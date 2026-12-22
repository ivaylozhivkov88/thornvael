import { afterEach, describe, expect, it, vi } from 'vitest';
import { SaveUi, type SaveUiCtx } from '../src/saveui';
import { S } from '../src/strings';

vi.mock('../src/audio', () => ({ play: vi.fn() }));
vi.mock('../src/save', () => ({ makeSave: () => ({}), encodeSave: vi.fn() }));
vi.mock('../src/savedb', () => ({
  AUTO: 'auto',
  autoSlotFor: (id: string | null | undefined) => (id ? `auto:${id}` : 'auto'),
  isAutoSlot: (id: string) => id === 'auto' || id.startsWith('auto:'),
  listSaves: vi.fn().mockResolvedValue([]),
  getSave: vi.fn().mockResolvedValue(null),
  importSaveText: vi.fn(),
  deleteSave: vi.fn().mockResolvedValue(undefined),
  deleteAutoSave: vi.fn().mockResolvedValue(undefined),
  putSave: vi.fn().mockRejectedValue(new Error('Storage full')),
  putAutoSave: vi.fn().mockRejectedValue(new Error('Storage full')),
}));

function makeUi(capture: SaveUiCtx['capture']) {
  vi.stubGlobal('document', { createElement: () => ({ setAttribute() {} }), body: { append() {} } });
  const toast = vi.fn();
  const ui = new SaveUi({ capture, toast, label: () => 'test', onOpen() {}, standalone: false, ios: false });
  return { ui, toast };
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('Save failure messages', () => {
  it('explains why a manual save cannot be made without a game', async () => {
    const { ui, toast } = makeUi(() => null);
    expect(await ui.save(null, 'test')).toBe(false);
    expect(toast).toHaveBeenCalledWith(S.save.cannot);
  });
  it('reports a failed manual write to the player', async () => {
    const { ui, toast } = makeUi(() => ({}) as ReturnType<SaveUiCtx['capture']>);
    expect(await ui.save(null, 'test')).toBe(false);
    expect(toast).toHaveBeenCalledWith('Storage full');
  });
  it('notifies once when autosave storage fails repeatedly', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { ui, toast } = makeUi(() => ({}) as ReturnType<SaveUiCtx['capture']>);
    expect(await ui.autosave()).toBe(false);
    expect(await ui.autosave()).toBe(false);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith(S.save.autoFailed);
  });
});
