
async function carregarCardsPorTipo(tipo, idContainer) {

    const container = document.getElementById(idContainer);

    if (!container) {
        console.error("Container não encontrado:", idContainer);
        return;
    }

    // Traduz os tipos para inglês, como a API exige
    const tipos = {
        fogo: "fire",
        agua: "water",
        terra: "ground",
        planta: "grass"
    };

    tipo = tipos[tipo.toLowerCase()] || tipo.toLowerCase();

    container.innerHTML = '<p class="loading">Carregando Pokémon...</p>';

    try {
        const resposta = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar os Pokémon");
        }

        const dados = await resposta.json();

        const seisPrimeiros = dados.pokemon.slice(0, 6);

        const promessas = seisPrimeiros.map(async (item) => {
            const respostaPokemon = await fetch(item.pokemon.url);

            if (!respostaPokemon.ok) {
                throw new Error("Erro ao buscar os detalhes");
            }

            return await respostaPokemon.json();
        });

        const pokemons = await Promise.all(promessas);

        container.innerHTML = "";

        pokemons.forEach(pokemon => {

            const imagem = pokemon.sprites.other["official-artwork"].front_default;
            const altura = (pokemon.height / 10).toFixed(1);
            const peso = (pokemon.weight / 10).toFixed(1);

            const badges = pokemon.types.map(item => {
                return `<span class="badge">${item.type.name}</span>`;
            }).join("");

            container.innerHTML += `
                <article class="tcg-card">

                    <header class="card-header">
                        <h3>#${pokemon.id} ${pokemon.name.toUpperCase()}</h3>
                    </header>

                    <div class="card-img">
                        <img src="${imagem || pokemon.sprites.front_default}" alt="${pokemon.name}">
                    </div>

                    <div class="card-types">
                        ${badges}
                    </div>

                    <p class="card-info">
                        <strong>Altura:</strong> ${altura} m
                    </p>

                    <p class="card-info">
                        <strong>Peso:</strong> ${peso} kg
                    </p>

                    <p class="card-hp">
                        HP: ${pokemon.stats[0].base_stat}
                    </p>

                </article>
            `;
        });

    } catch (erro) {

        console.error("Erro ao carregar Pokémon:", erro);

        container.innerHTML = `
            <p class="erro">
                Não foi possível carregar os Pokémon.
                Verifique sua conexão e tente novamente.
            </p>
        `;
    }
}
