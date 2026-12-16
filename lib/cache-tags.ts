export function hrCacheTag(userId: string) {
  return `hr-records:${userId}`;
}

export function datasetCacheTag(userId: string) {
  return `user-dataset:${userId}`;
}
