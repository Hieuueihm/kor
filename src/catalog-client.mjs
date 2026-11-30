let promise;
export function getLocalCatalog() {
  return promise ||= window.haru.catalog().catch(error => { promise = null; throw error; });
}
