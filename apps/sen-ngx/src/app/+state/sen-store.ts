import {computed, effect, inject} from '@angular/core';
import {Router} from '@angular/router';
import {patchState, signalStore, withComputed, withHooks, withMethods, withState} from '@ngrx/signals';
import {
  DEFAULT_LIMIT,
  LIMIT_STEP,
  MAX_LIMIT,
  MAX_PLAYERS,
  MIN_LIMIT,
  MIN_PLAYERS,
  Player,
  ScoreRow,
  SenGame,
  SenState,
  Stage,
  STAGES,
  WAKE_UP_PENALTY,
} from './sen-state.model';
import {STAGE_URL} from '../stage-urls';

export const LOCAL_STORAGE_KEY = 'dasiekjs:sen-raven-counter-state';

const initialGame: SenGame = {
  stage: 'setup',
  names: ['', ''],
  resuming: false,
  startPoints: ['', ''],
  penaltyOn: true,
  limit: DEFAULT_LIMIT,
  players: [],
  round: 1,
  caller: null,
  points: {},
  history: [],
  news: '',
};

const initialState: SenState = {...initialGame, savedGame: null};

interface SetupPlayer {
  name: string;
  total: number;
}

const freshGame = (setup: SetupPlayer[]): Partial<SenGame> => ({
  stage: 'round',
  names: setup.map((p) => p.name),
  players: setup.map(({name, total}) => ({name, total, last: null, outRound: 0})),
  round: 1,
  caller: null,
  points: {},
  history: [],
  news: '',
});

/** Reads the stored game; returns null when there is nothing worth restoring. */
const readSavedGame = (): SenGame | null => {
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) return null;
  try {
    const game: SenGame = {...initialGame, ...(JSON.parse(raw) as Partial<SenGame>)};
    if (!STAGES.includes(game.stage)) return null;
    game.startPoints = game.names.map((_, i) => game.startPoints[i] ?? '');
    if (game.stage !== 'setup' && game.players.length < MIN_PLAYERS) return null;
    const hasProgress = game.stage !== 'setup' || game.names.some((n) => n.trim());
    return hasProgress ? game : null;
  } catch {
    return null;
  }
};

const parsePoints = (raw: string | undefined): number | null =>
  raw === undefined || raw === '' ? null : Number(raw);

/** Players still in game sort first; then by elimination round (later is better), then by total. */
const placeKey = (p: Player) => (p.outRound ? p.outRound : Infinity);
const samePlace = (a: Player, b: Player) => placeKey(a) === placeKey(b) && a.total === b.total;

export const senStore = signalStore(
  {providedIn: 'root'},
  withState(initialState),
  withComputed((store) => {
    /** Players as they will enter the game: blank rows skipped, start points only when resuming. */
    const setupPlayers = computed<SetupPlayer[]>(() =>
      store.names()
        .map((name, i) => ({name: name.trim(), total: store.resuming() ? Number(store.startPoints()[i] || 0) : 0}))
        .filter((p) => p.name),
    );
    const cleanNames = computed(() => setupPlayers().map((p) => p.name));
    const duplicateNames = computed(
      () => new Set(cleanNames().map((n) => n.toLowerCase())).size < cleanNames().length,
    );
    const limitValid = computed(() => store.limit() >= MIN_LIMIT && store.limit() <= MAX_LIMIT);
    /** First player who already has as many points as the limit; such a game can't be resumed. */
    const overLimitPlayer = computed(() =>
      limitValid() ? setupPlayers().find((p) => p.total >= store.limit()) : undefined,
    );
    const canStart = computed(() =>
      cleanNames().length >= MIN_PLAYERS && !duplicateNames() && limitValid() && !overLimitPlayer(),
    );

    const scoreRows = computed<ScoreRow[]>(() => {
      const points = store.points();
      const active = store.players()
        .map((player, index) => ({player, index}))
        .filter(({player}) => !player.outRound);
      const values = active.map(({index}) => parsePoints(points[index]));
      const known = values.filter((v): v is number => v !== null);
      const complete = known.length === values.length;
      const min = Math.min(...known);

      return active.map(({player, index}, i) => {
        const value = values[i];
        const fine = complete && store.penaltyOn() && store.caller() === index && (value ?? 0) > min
          ? WAKE_UP_PENALTY
          : 0;
        return {index, player, value, fine, total: player.total + (value ?? 0) + fine};
      });
    });
    const missingCount = computed(() => scoreRows().filter((r) => r.value === null).length);

    const ranking = computed(() => {
      const sorted = [...store.players()].sort((a, b) =>
        placeKey(a) === placeKey(b) ? a.total - b.total : placeKey(b) - placeKey(a),
      );
      return sorted.map((player) => ({
        player,
        place: sorted.findIndex((q) => samePlace(player, q)) + 1,
      }));
    });

    return {
      cleanNames,
      duplicateNames,
      limitValid,
      setupPlayers,
      overLimitPlayer,
      canStart,
      canAddPlayer: computed(() => store.names().length < MAX_PLAYERS),
      canRemovePlayer: computed(() => store.names().length > MIN_PLAYERS),
      setupHint: computed(() =>
        duplicateNames() ? 'Dwie osoby mają to samo imię.'
          : cleanNames().length < MIN_PLAYERS ? 'Wpisz co najmniej dwa imiona.'
            : !limitValid() ? `Gramy do ${MIN_LIMIT}–${MAX_LIMIT} punktów.`
              : overLimitPlayer() ? `${overLimitPlayer()?.name} ma już ${overLimitPlayer()?.total}, a gramy do ${store.limit()}.`
                : '',
      ),
      activePlayers: computed(() =>
        store.players().map((player, index) => ({player, index})).filter(({player}) => !player.outRound),
      ),
      outPlayers: computed(() => store.players().filter((p) => p.outRound)),
      callerName: computed(() => {
        const caller = store.caller();
        return caller === null ? '' : store.players()[caller]?.name ?? '';
      }),
      scoreRows,
      missingCount,
      /** True when committing the current scores leaves at most one player in game. */
      endsGame: computed(() =>
        missingCount() === 0 && scoreRows().filter((r) => r.total < store.limit()).length <= 1,
      ),
      canUndo: computed(() => store.history().length > 0),
      ranking,
      winners: computed(() => {
        const r = ranking();
        return r.length ? r.filter(({player}) => samePlace(player, r[0].player)).map(({player}) => player) : [];
      }),
    };
  }),
  withMethods((store) => {
    const router = inject(Router);
    /** Moves the game to a stage and shows its route; replaces history so Back can't reach stale stages. */
    const goTo = (stage: Stage, patch: Partial<SenGame> = {}) => {
      patchState(store, {...patch, stage});
      void router.navigateByUrl(STAGE_URL[stage], {replaceUrl: true});
    };

    return {
      setName(index: number, name: string) {
        patchState(store, (s) => ({names: s.names.map((n, i) => (i === index ? name : n))}));
      },
      addPlayer() {
        if (store.canAddPlayer()) {
          patchState(store, (s) => ({names: [...s.names, ''], startPoints: [...s.startPoints, '']}));
        }
      },
      removePlayer(index: number) {
        if (store.canRemovePlayer()) {
          patchState(store, (s) => ({
            names: s.names.filter((_, i) => i !== index),
            startPoints: s.startPoints.filter((_, i) => i !== index),
          }));
        }
      },
      toggleResuming() {
        patchState(store, (s) => ({resuming: !s.resuming}));
      },
      setStartPoints(index: number, raw: string) {
        const value = raw.replace(/\D/g, '').slice(0, 3);
        patchState(store, (s) => ({
          startPoints: s.names.map((_, i) => (i === index ? value : s.startPoints[i] ?? '')),
        }));
      },
      togglePenalty() {
        patchState(store, (s) => ({penaltyOn: !s.penaltyOn}));
      },
      setLimit(raw: string) {
        const digits = raw.replace(/\D/g, '').slice(0, 3);
        patchState(store, {limit: digits ? Number(digits) : 0});
      },
      stepLimit(direction: 1 | -1) {
        const current = store.limit() || DEFAULT_LIMIT;
        const next = (Math.round(current / LIMIT_STEP) + direction) * LIMIT_STEP;
        patchState(store, {limit: Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, next))});
      },
      startGame() {
        if (store.canStart()) goTo('round', freshGame(store.setupPlayers()));
      },
      callWakeUp(index: number) {
        goTo('confirm', {caller: index});
      },
      confirmWakeUp() {
        goTo('scores');
      },
      backToRound() {
        goTo('round', {caller: null});
      },
      deckEnd() {
        goTo('scores', {caller: null});
      },
      setPoints(index: number, raw: string) {
        const value = raw.replace(/\D/g, '').slice(0, 2);
        patchState(store, (s) => ({points: {...s.points, [index]: value}}));
      },
      commitRound() {
        if (store.missingCount() > 0) return;
        const rows = store.scoreRows();
        const round = store.round();
        const limit = store.limit();
        const players = store.players().map((p, i) => {
          const row = rows.find((r) => r.index === i);
          return row
            ? {name: p.name, total: row.total, last: (row.value ?? 0) + row.fine, outRound: row.total >= limit ? round : 0}
            : p;
        });
        const gone = players.filter((p) => p.outRound === round);
        const over = players.filter((p) => !p.outRound).length <= 1;
        const news = gone.length === 1
          ? `${gone[0].name} ma ${gone[0].total} i odpada z gry.`
          : gone.length
            ? `Z gry odpadają: ${gone.map((p) => `${p.name} (${p.total})`).join(', ')}.`
            : '';

        goTo(over ? 'end' : 'round', {
          players,
          news,
          round: over ? round : round + 1,
          caller: null,
          points: {},
          history: [
            ...store.history(),
            {players: store.players(), round, caller: store.caller(), points: store.points(), news: store.news()},
          ],
        });
      },
      undoRound() {
        const history = store.history();
        if (!history.length) return;
        goTo('scores', {...history[history.length - 1], history: history.slice(0, -1)});
      },
      rematch() {
        goTo('round', freshGame(store.players().map((p) => ({name: p.name, total: 0}))));
      },
      changePlayers() {
        goTo('setup', {
          names: store.players().map((p) => p.name),
          resuming: false,
          startPoints: store.players().map(() => ''),
        });
      },
      /** Throws the whole game away (players, scores, settings) and goes back to entering players. */
      resetGame() {
        goTo('setup', initialGame);
      },
      restoreSavedGame() {
        const saved = store.savedGame();
        if (!saved) return;
        patchState(store, {savedGame: null});
        goTo(saved.stage, saved);
      },
      discardSavedGame() {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        patchState(store, {savedGame: null});
      },
    };
  }),
  withHooks({
    onInit(store) {
      patchState(store, {savedGame: readSavedGame()});

      effect(() => {
        // don't overwrite the stored game until the player decides what to do with it
        if (store.savedGame()) return;
        const game: SenGame = {
          stage: store.stage(),
          names: store.names(),
          resuming: store.resuming(),
          startPoints: store.startPoints(),
          penaltyOn: store.penaltyOn(),
          limit: store.limit(),
          players: store.players(),
          round: store.round(),
          caller: store.caller(),
          points: store.points(),
          history: store.history(),
          news: store.news(),
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(game));
      });
    },
  }),
);
