import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSoundProfile, saveSoundProfile } from '../soundProfile';
import { defaultAssignments } from '../../utils/archiveSounds';
const { get, create, update, currentUser } = vi.hoisted(() => ({
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  currentUser: vi.fn(),
}));
vi.mock('aws-amplify/api', () => ({
  generateClient: () => ({ models: { SoundProfile: { get, create, update } } }),
}));
vi.mock('aws-amplify/auth', () => ({ getCurrentUser: currentUser }));
const settings = { assignments: defaultAssignments, volume: 0.3, muted: false };
beforeEach(() => {
  vi.resetAllMocks();
  currentUser.mockResolvedValue({ userId: 'pilot-a' });
});
describe('sound profile API', () => {
  it('uses the signed-in owner and user-pool authorization for reads and updates', async () => {
    get.mockResolvedValue({
      data: { userId: 'pilot-a', settings: JSON.stringify(settings) },
    });
    update.mockResolvedValue({ data: { userId: 'pilot-a' } });
    expect(await loadSoundProfile('pilot-a')).toEqual(settings);
    await saveSoundProfile('pilot-a', settings);
    expect(get).toHaveBeenCalledWith(
      { userId: 'pilot-a' },
      { authMode: 'userPool' }
    );
    expect(update).toHaveBeenCalledWith(
      { userId: 'pilot-a', settings: JSON.stringify(settings), version: 1 },
      { authMode: 'userPool' }
    );
  });
  it('rejects saving under a different account and surfaces GraphQL errors', async () => {
    await expect(saveSoundProfile('pilot-b', settings)).rejects.toThrow(
      'account changed'
    );
    expect(create).not.toHaveBeenCalled();
    get.mockResolvedValue({
      data: null,
      errors: [{ message: 'Unauthorized' }],
    });
    await expect(loadSoundProfile('pilot-a')).rejects.toThrow('Could not load');
    await expect(saveSoundProfile('pilot-a', settings)).rejects.toThrow(
      'Could not read'
    );
    expect(create).not.toHaveBeenCalled();
  });
  it('creates the first profile and retries an explicit save after a create race', async () => {
    get.mockResolvedValue({ data: null });
    create.mockResolvedValue({
      data: null,
      errors: [{ errorType: 'DynamoDB:ConditionalCheckFailedException' }],
    });
    update.mockResolvedValue({ data: { userId: 'pilot-a' } });
    await saveSoundProfile('pilot-a', settings);
    expect(create).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });
});
