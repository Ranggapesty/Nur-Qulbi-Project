let catalogUpdatedAt = Date.now();

export function getCatalogUpdatedAt(): number {
  return catalogUpdatedAt;
}

export function bumpCatalogUpdatedAt(): number {
  catalogUpdatedAt = Date.now();
  return catalogUpdatedAt;
}
