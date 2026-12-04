
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }

    if (!aUnFiltreOuTri) {
      setAnnoncesListe(annoncesInitiales);
      setTotalExact(
        typeof totalAnnonces === "number" ? totalAnnonces : annoncesInitiales.length
      );
      return;
    }

    const timer = window.setTimeout(() => {
      executerRequeteServeur(0, false);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [aUnFiltreOuTri, annoncesInitiales, totalAnnonces, executerRequeteServeur]);

  function reinitialiserTout() {
    setRecherche("");
    setCommune("Toutes");
    setCategorieId("Toutes");
    setEtatFiltre("Tous");
    setPrixMin("");
    setPrixMax("");
    setTri("recentes");
  }

  const aPlusDAnnonces = annoncesListe.length < totalExact;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-3 shadow-xs mb-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article, quartier..."
              className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-2 text-sm pr-8"
            />
            {recherche && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setRecherche("")}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <select
              aria-label="Catégorie"
              value={categorieId}
              onChange={(e) =>
                setCategorieId(e.target.value === "Toutes" ? "Toutes" : Number(e.target.value))
              }
              className="flex-1 sm:w-44 border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-2.5 py-2 text-xs sm:text-sm bg-white"
            >
              <option value="Toutes">Catégories</option>
              {categoriesInitiales.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </select>

            <select
              aria-label="Commune"
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              className="flex-1 sm:w-40 border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-2.5 py-2 text-xs sm:text-sm bg-white"
            >
              <option value="Toutes">Communes</option>
              {COMMUNES_ABIDJAN.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltresOuverts((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold shrink-0 transition ${
                filtresOuverts || nbFiltresActifs > 0
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                  : "bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filtres</span>
              {nbFiltresActifs > 0 && (
                <span className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                  {nbFiltresActifs}
                </span>
              )}
            </button>
          </div>
        </div>  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }

    if (!aUnFiltreOuTri) {
      setAnnoncesListe(annoncesInitiales);
      setTotalExact(
        typeof totalAnnonces === "number" ? totalAnnonces : annoncesInitiales.length
      );
      return;
    }

    const timer = window.setTimeout(() => {
      executerRequeteServeur(0, false);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [aUnFiltreOuTri, annoncesInitiales, totalAnnonces, executerRequeteServeur]);

  function reinitialiserTout() {
    setRecherche("");
    setCommune("Toutes");
    setCategorieId("Toutes");
    setEtatFiltre("Tous");
    setPrixMin("");
    setPrixMax("");
    setTri("recentes");
  }

  const aPlusDAnnonces = annoncesListe.length < totalExact;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-3 shadow-xs mb-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article, quartier..."
              className="w-full border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-3.5 py-2 text-sm pr-8"
            />
            {recherche && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setRecherche("")}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <select
              aria-label="Catégorie"
              value={categorieId}
              onChange={(e) =>
                setCategorieId(e.target.value === "Toutes" ? "Toutes" : Number(e.target.value))
              }
              className="flex-1 sm:w-44 border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-2.5 py-2 text-xs sm:text-sm bg-white"
            >
              <option value="Toutes">Catégories</option>
              {categoriesInitiales.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </select>

            <select
              aria-label="Commune"
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              className="flex-1 sm:w-40 border border-gray-300 focus:border-emerald-600 focus:outline-none rounded-xl px-2.5 py-2 text-xs sm:text-sm bg-white"
            >
              <option value="Toutes">Communes</option>
              {COMMUNES_ABIDJAN.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltresOuverts((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold shrink-0 transition ${
                filtresOuverts || nbFiltresActifs > 0
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                  : "bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filtres</span>
              {nbFiltresActifs > 0 && (
                <span className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                  {nbFiltresActifs}
                </span>
              )}
            </button>
          </div>
        </div>
        {filtresOuverts && (
          <div className="pt-2.5 border-t border-gray-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                aria-label="État de l'article"
                value={etatFiltre}
                onChange={(e) => setEtatFiltre(e.target.value)}
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white"
              >
                <option value="Tous">Tous les états</option>
                {ETATS_ARTICLE.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={prixMin}
                  onChange={(e) => setPrixMin(e.target.value)}
                  placeholder="Prix min (F)"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <span className="text-gray-400 text-xs">—</span>
                <input
                  type="number"
                  min={0}
                  value={prixMax}
                  onChange={(e) => setPrixMax(e.target.value)}
                  placeholder="Prix max (F)"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
              </div>

              <select
                aria-label="Trier par"
                value={tri}
                onChange={(e) =>
                  setTri(e.target.value as "recentes" | "prix_asc" | "prix_desc")
                }
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold bg-white"
              >
                <option value="recentes">Trier : Plus récentes</option>
                <option value="prix_asc">Trier : Prix croissant</option>
                <option value="prix_desc">Trier : Prix décroissant</option>
              </select>
            </div>

            <AlertesRecherche
              annonces={annoncesListe}
              categories={categoriesInitiales}
              recherche={recherche}
              commune={commune}
              categorieId={categorieId}
              prixMax={prixMax}
              onAppliquerAlerte={({
                recherche: r,
                commune: c,
                categorieId: cat,
                prixMax: max,
              }) => {
                setRecherche(r);
                setCommune(c);
                setCategorieId(cat);
                setPrixMax(max);
              }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 mb-3">
        <h1 className="text-sm sm:text-base font-black text-gray-900">
          {chargementFiltre
            ? "Recherche en cours..."
            : `${totalExact} annonce(s) disponible(s) à Abidjan`}
        </h1>
        {(nbFiltresActifs > 0 || recherche.trim()) && (
          <button
            type="button"
            onClick={reinitialiserTout}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {annoncesListe.length === 0 && !chargementFiltre ? (
        <EmptyAnnonces onReinitialiser={aUnFiltreOuTri ? reinitialiserTout : undefined} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {annoncesListe.map((annonce) => (
              <AnnonceCard key={annonce.id} annonce={annonce} />
            ))}
          </div>

          {aPlusDAnnonces && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <p className="text-xs text-gray-500">
                Affichage de {annoncesListe.length} sur {totalExact} annonces
              </p>
              <button
                type="button"
                disabled={chargementSuite}
                onClick={() => executerRequeteServeur(annoncesListe.length, true)}
                className="px-6 py-3 rounded-2xl bg-white border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-extrabold text-xs sm:text-sm shadow-xs transition disabled:opacity-50"
              >
                {chargementSuite ? "Chargement en cours..." : "Charger plus d'annonces"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
