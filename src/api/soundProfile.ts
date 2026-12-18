import { generateClient } from 'aws-amplify/api';
import { getCurrentUser } from 'aws-amplify/auth';
import type { Schema } from '../../amplify/data/resource';
import { readSoundSettings, SoundSettings } from '../utils/archiveSounds';

async function profileModel(expectedUserId: string) {
  const user = await getCurrentUser();
  if (user.userId !== expectedUserId)
    throw new Error('The signed-in account changed.');
  return generateClient<Schema>().models.SoundProfile;
}

export async function loadSoundProfile(
  userId: string
): Promise<SoundSettings | null> {
  const model = await profileModel(userId);
  const result = await model.get({ userId }, { authMode: 'userPool' });
  if (result.errors?.length)
    throw new Error('Could not load the sound profile.');
  if (!result.data) return null;
  const raw = result.data.settings;
  return readSoundSettings(typeof raw === 'string' ? raw : JSON.stringify(raw));
}

export async function saveSoundProfile(
  userId: string,
  settings: SoundSettings
): Promise<void> {
  const model = await profileModel(userId);
  const existing = await model.get({ userId }, { authMode: 'userPool' });
  if (existing.errors?.length)
    throw new Error('Could not read the sound profile before saving.');
  const input = { userId, settings: JSON.stringify(settings), version: 1 };
  let result = existing.data
    ? await model.update(input, { authMode: 'userPool' })
    : await model.create(input, { authMode: 'userPool' });
  // Two tabs can create the first profile together; the latest explicit save wins.
  if (
    !existing.data &&
    result.errors?.some((error) =>
      error.errorType?.includes('ConditionalCheckFailed')
    )
  ) {
    result = await model.update(input, { authMode: 'userPool' });
  }
  if (result.errors?.length || !result.data)
    throw new Error('Could not save the sound profile.');
}
