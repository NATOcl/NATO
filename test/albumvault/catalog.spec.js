import { buildBackup, downloadJson, MAX_BACKUP_BYTES, replaceCatalogWithBackup } from "../../AlbumVault/src/lib/backup.js";
import { getAllAlbums, saveAlbum, STORE } from "../../AlbumVault/src/lib/db.js";

function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

describe("Catálogo de AlbumVault", () => {
  let name;
  const album = {
    id: "uno", title: "Hits", titleKey: "hits", artist: "Queen", artistKey: "queen",
    year: 1981, rating: 0, songs: [{ id: "s", title: "Flash", rating: 4.5, position: 0 }]
  };

  beforeEach(() => {
    name = `albumvault-test-${crypto.randomUUID()}`;
    const open = indexedDB.open.bind(indexedDB);
    spyOn(indexedDB, "open").and.callFake((_, version) => open(name, version));
  });

  afterEach(async () => { await result(indexedDB.deleteDatabase(name)); });

  it("migra la base anterior y restaura discos homónimos, portadas, canciones y discos sin valorar", async () => {
    const request = indexedDB.open(name, 2);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: "id" });
      store.createIndex("title", "titleKey", { unique: true });
      store.add({ ...album, artistKey: undefined, cover: new Blob(["portada"], { type: "image/png" }) });
    };
    (await result(request)).close();
    await saveAlbum({ ...album, id: "dos", artist: "ABBA", artistKey: "abba" });
    await expectAsync(saveAlbum({ ...album, id: "tres" })).toBeRejected();

    const backup = await buildBackup();
    await replaceCatalogWithBackup({ ...backup, albums: [] });
    expect(await replaceCatalogWithBackup(JSON.parse(JSON.stringify(backup)))).toBe(2);
    const rows = await getAllAlbums();
    const queen = rows.find(row => row.id === album.id);
    expect(queen).toEqual(jasmine.objectContaining(album));
    expect(await queen.cover.text()).toBe("portada");
    expect(rows.find(row => row.id === "dos").artist).toBe("ABBA");
  });

  it("rechaza IDs repetidos antes de reemplazar el catálogo", async () => {
    await saveAlbum(album);
    const backup = await buildBackup();
    backup.albums.push({ ...backup.albums[0], title: "Otro disco" });
    await expectAsync(replaceCatalogWithBackup(backup)).toBeRejectedWithError("DUPLICATE_BACKUP_ID");
    expect(await getAllAlbums()).toEqual([album]);
  });

  it("no descarga copias que exceden el límite de importación", () => {
    const create = spyOn(URL, "createObjectURL");
    expect(() => downloadJson("copia.json", "é".repeat(MAX_BACKUP_BYTES / 2))).toThrowError("BACKUP_TOO_LARGE");
    expect(create).not.toHaveBeenCalled();
  });
});
