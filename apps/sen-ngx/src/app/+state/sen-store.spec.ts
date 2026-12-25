import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {expect} from 'vitest';
import {LOCAL_STORAGE_KEY, senStore} from './sen-store';
import {appRoutes} from '../app.routes';

const startWith = (...names: string[]) => {
  const store = TestBed.inject(senStore);
  names.forEach((n, i) => {
    if (i >= store.names().length) store.addPlayer();
    store.setName(i, n);
  });
  store.startGame();
  return store;
};

const scoreRound = (store: ReturnType<typeof startWith>, points: Record<number, string>) => {
  Object.entries(points).forEach(([i, v]) => store.setPoints(Number(i), v));
  store.commitRound();
};

describe('senStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({providers: [provideRouter(appRoutes)]});
  });

  describe('setup', () => {
    it('should require at least two unique names', () => {
      const store = TestBed.inject(senStore);
      store.setName(0, 'Ania');
      expect(store.canStart()).toBe(false);
      expect(store.setupHint()).toBe('Wpisz co najmniej dwa imiona.');

      store.setName(1, ' ania ');
      expect(store.duplicateNames()).toBe(true);
      expect(store.setupHint()).toBe('Dwie osoby mają to samo imię.');

      store.setName(1, 'Marek');
      expect(store.canStart()).toBe(true);
    });

    it('should keep between 2 and 5 players', () => {
      const store = TestBed.inject(senStore);
      store.removePlayer(0);
      expect(store.names()).toHaveLength(2);
      for (let i = 0; i < 5; i++) store.addPlayer();
      expect(store.names()).toHaveLength(5);
    });

    it('should play to 100 points by default and accept a custom limit', () => {
      const store = TestBed.inject(senStore);
      expect(store.limit()).toBe(100);

      store.setLimit('1x50');
      expect(store.limit()).toBe(150);
      store.setLimit('');
      expect(store.limit()).toBe(0);
      store.setName(0, 'Ania');
      store.setName(1, 'Marek');
      expect(store.canStart()).toBe(false);
      expect(store.setupHint()).toBe('Gramy do 10–990 punktów.');

      store.stepLimit(1);
      expect(store.limit()).toBe(110);
      store.setLimit('15');
      store.stepLimit(-1);
      expect(store.limit()).toBe(10);
      store.stepLimit(-1);
      expect(store.limit()).toBe(10);
      expect(store.canStart()).toBe(true);
    });

    it('should resume a game with points the players already have', () => {
      const store = TestBed.inject(senStore);
      store.setName(0, 'Ania');
      store.setName(1, '');
      store.addPlayer();
      store.setName(2, 'Marek');
      store.toggleResuming();
      store.setStartPoints(0, '4x2');
      store.setStartPoints(1, '99');
      store.setStartPoints(2, '');
      expect(store.startPoints()).toEqual(['42', '99', '']);

      store.startGame();
      expect(store.players().map((p) => [p.name, p.total])).toEqual([['Ania', 42], ['Marek', 0]]);
      expect(store.round()).toBe(1);
    });

    it('should ignore start points when not resuming', () => {
      const store = TestBed.inject(senStore);
      store.setName(0, 'Ania');
      store.setName(1, 'Marek');
      store.toggleResuming();
      store.setStartPoints(0, '30');
      store.toggleResuming();
      store.startGame();
      expect(store.players().map((p) => p.total)).toEqual([0, 0]);
    });

    it('should block resuming when someone already reached the limit', () => {
      const store = TestBed.inject(senStore);
      store.setName(0, 'Ania');
      store.setName(1, 'Marek');
      store.toggleResuming();
      store.setStartPoints(1, '100');
      expect(store.canStart()).toBe(false);
      expect(store.setupHint()).toBe('Marek ma już 100, a gramy do 100.');

      store.setLimit('150');
      expect(store.canStart()).toBe(true);
    });

    it('should keep start points aligned when players are removed', () => {
      const store = TestBed.inject(senStore);
      store.addPlayer();
      store.toggleResuming();
      ['10', '20', '30'].forEach((v, i) => store.setStartPoints(i, v));
      store.removePlayer(1);
      expect(store.startPoints()).toEqual(['10', '30']);
    });

    it('should start a game with trimmed names', () => {
      const store = startWith(' Ania ', 'Marek');
      expect(store.stage()).toBe('round');
      expect(store.players().map((p) => p.name)).toEqual(['Ania', 'Marek']);
      expect(store.round()).toBe(1);
    });
  });

  describe('scoring', () => {
    it('should strip non-digits and limit points to two digits', () => {
      const store = startWith('Ania', 'Marek');
      store.setPoints(0, 'a1b23');
      expect(store.points()[0]).toBe('12');
    });

    it('should not commit while scores are missing', () => {
      const store = startWith('Ania', 'Marek');
      store.deckEnd();
      store.setPoints(0, '4');
      expect(store.missingCount()).toBe(1);
      store.commitRound();
      expect(store.round()).toBe(1);
    });

    it('should add points and advance round', () => {
      const store = startWith('Ania', 'Marek');
      store.deckEnd();
      scoreRound(store, {0: '4', 1: '9'});
      expect(store.players().map((p) => [p.total, p.last])).toEqual([[4, 4], [9, 9]]);
      expect(store.round()).toBe(2);
      expect(store.stage()).toBe('round');
    });

    it('should fine the caller who does not have the lowest score', () => {
      const store = startWith('Ania', 'Marek');
      store.callWakeUp(0);
      expect(store.callerName()).toBe('Ania');
      store.confirmWakeUp();
      store.setPoints(0, '6');
      store.setPoints(1, '3');
      expect(store.scoreRows()[0].fine).toBe(5);
      store.commitRound();
      expect(store.players()[0].total).toBe(11);
      expect(store.players()[0].last).toBe(11);
    });

    it('should not fine the caller when tied for lowest or penalty is off', () => {
      const store = startWith('Ania', 'Marek');
      store.callWakeUp(0);
      store.confirmWakeUp();
      store.setPoints(0, '3');
      store.setPoints(1, '3');
      expect(store.scoreRows()[0].fine).toBe(0);

      store.setPoints(0, '8');
      store.togglePenalty();
      expect(store.scoreRows()[0].fine).toBe(0);
    });

    it('should cancel a wake-up call', () => {
      const store = startWith('Ania', 'Marek');
      store.callWakeUp(1);
      store.backToRound();
      expect(store.stage()).toBe('round');
      expect(store.caller()).toBeNull();
    });
  });

  describe('elimination and end', () => {
    it('should eliminate a player reaching 100 and announce it', () => {
      const store = startWith('Ania', 'Marek', 'Zosia');
      store.deckEnd();
      scoreRound(store, {0: '99', 1: '10', 2: '10'});
      store.deckEnd();
      scoreRound(store, {0: '1', 1: '10', 2: '10'});

      expect(store.players()[0].outRound).toBe(2);
      expect(store.news()).toBe('Ania ma 100 i odpada z gry.');
      expect(store.activePlayers().map((p) => p.player.name)).toEqual(['Marek', 'Zosia']);
      expect(store.outPlayers().map((p) => p.name)).toEqual(['Ania']);
    });

    it('should eliminate players at the custom limit', () => {
      const store = TestBed.inject(senStore);
      store.setLimit('30');
      const game = startWith('Ania', 'Marek', 'Zosia');
      game.deckEnd();
      scoreRound(game, {0: '30', 1: '29', 2: '0'});
      expect(game.players().map((p) => p.outRound)).toEqual([1, 0, 0]);
      expect(game.limit()).toBe(30);
    });

    it('should end the game when one player remains and rank by elimination', () => {
      const store = startWith('Ania', 'Marek', 'Zosia');
      store.deckEnd();
      scoreRound(store, {0: '99', 1: '50', 2: '10'});
      store.deckEnd();
      expect(store.endsGame()).toBe(false);
      scoreRound(store, {0: '5', 1: '10', 2: '10'});
      store.deckEnd();
      store.setPoints(1, '40');
      store.setPoints(2, '5');
      expect(store.endsGame()).toBe(true);
      store.commitRound();

      expect(store.stage()).toBe('end');
      expect(store.round()).toBe(3);
      expect(store.winners().map((p) => p.name)).toEqual(['Zosia']);
      expect(store.ranking().map((r) => [r.player.name, r.place])).toEqual([['Zosia', 1], ['Marek', 2], ['Ania', 3]]);
    });

    it('should undo the last round back to scores entry', () => {
      const store = startWith('Ania', 'Marek');
      store.deckEnd();
      scoreRound(store, {0: '4', 1: '9'});
      store.undoRound();

      expect(store.stage()).toBe('scores');
      expect(store.round()).toBe(1);
      expect(store.players().map((p) => p.total)).toEqual([0, 0]);
      expect(store.points()).toEqual({0: '4', 1: '9'});
      expect(store.canUndo()).toBe(false);
    });

    it('should start a rematch with the same players', () => {
      const store = startWith('Ania', 'Marek');
      store.deckEnd();
      scoreRound(store, {0: '99', 1: '1'});
      store.deckEnd();
      scoreRound(store, {0: '1', 1: '1'});
      expect(store.stage()).toBe('end');
      store.rematch();
      expect(store.stage()).toBe('round');
      expect(store.players().every((p) => p.total === 0)).toBe(true);
    });
  });

  it('should reset the whole game and go back to entering players', () => {
    const store = TestBed.inject(senStore);
    store.setLimit('50');
    startWith('Ania', 'Marek');
    store.deckEnd();
    scoreRound(store, {0: '4', 1: '9'});
    store.resetGame();
    TestBed.tick();

    expect(store.stage()).toBe('setup');
    expect(store.players()).toEqual([]);
    expect(store.names()).toEqual(['', '']);
    expect(store.limit()).toBe(100);
    expect(store.history()).toEqual([]);
    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}').players).toEqual([]);
  });

  describe('saved game', () => {
    const saveGame = (game: object) => localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(game));

    it('should offer to restore a game in progress without applying it', () => {
      saveGame({stage: 'scores', limit: 50, round: 3, names: ['Ania', 'Marek'],
        players: [{name: 'Ania', total: 20, last: 4, outRound: 0}, {name: 'Marek', total: 31, last: 9, outRound: 0}]});
      const store = TestBed.inject(senStore);

      expect(store.savedGame()?.round).toBe(3);
      expect(store.stage()).toBe('setup');
      TestBed.tick();
      expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}').round).toBe(3);
    });

    it('should restore the saved game', () => {
      saveGame({stage: 'round', limit: 50, round: 3, names: ['Ania', 'Marek'],
        players: [{name: 'Ania', total: 20, last: 4, outRound: 0}, {name: 'Marek', total: 31, last: 9, outRound: 0}]});
      const store = TestBed.inject(senStore);
      store.restoreSavedGame();

      expect(store.savedGame()).toBeNull();
      expect(store.stage()).toBe('round');
      expect(store.limit()).toBe(50);
      expect(store.players().map((p) => p.total)).toEqual([20, 31]);
    });

    it('should discard the saved game', () => {
      saveGame({stage: 'round', round: 3, names: ['Ania', 'Marek'],
        players: [{name: 'Ania', total: 20, last: 4, outRound: 0}, {name: 'Marek', total: 31, last: 9, outRound: 0}]});
      const store = TestBed.inject(senStore);
      store.discardSavedGame();
      TestBed.tick();

      expect(store.savedGame()).toBeNull();
      expect(store.players()).toEqual([]);
      expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}').stage).toBe('setup');
    });

    it('should offer typed names but skip an empty setup or broken data', () => {
      saveGame({stage: 'setup', names: ['Ania', '']});
      expect(TestBed.inject(senStore).savedGame()?.names).toEqual(['Ania', '']);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({providers: [provideRouter(appRoutes)]});
      saveGame({stage: 'setup', names: ['', '']});
      expect(TestBed.inject(senStore).savedGame()).toBeNull();

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({providers: [provideRouter(appRoutes)]});
      localStorage.setItem(LOCAL_STORAGE_KEY, '{oops');
      expect(TestBed.inject(senStore).savedGame()).toBeNull();
    });
  });

  it('should persist state in localStorage', () => {
    startWith('Ania', 'Marek');
    TestBed.tick();
    const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}');
    expect(saved.stage).toBe('round');
    expect(saved.players).toHaveLength(2);
  });
});
