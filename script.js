
const form = document.querySelector("#battle-form");
const firstInput = document.querySelector("#first-pokemon");
const secondInput = document.querySelector("#second-pokemon");
const message = document.querySelector("#message");
const battleCount = document.querySelector("#battle-count");
const battleLog = document.querySelector("#battle-log");
const clearAll = document.querySelector("#clear-all");

function updateCount() {
    const count = battleLog.children.length;
    battleCount.textContent = `${count} battles`;
}

async function getPokemon(name) {
    const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${name}`
    );

    if (!response.ok) {
        throw new Error(`NOT_FOUND:${name}`);
    }

    return await response.json();
}

function getTotal(pokemon) {
    return pokemon.stats.reduce((total, stat) => {
        return total + stat.base_stat;
    }, 0);
}

function createPokemonCard(pokemon, total, isWinner) {
    const card = document.createElement("div");
    card.className = "pokemon";

    const image = document.createElement("img");
    image.setAttribute("src", pokemon.sprites.front_default);
    image.setAttribute("alt", pokemon.name);

    const name = document.createElement("h4");
    name.textContent = pokemon.name;

    if (isWinner) {
        name.style.color = "green";
    }

    const types = document.createElement("p");
    types.textContent = "Types: " + pokemon.types
        .map(type => type.type.name)
        .join(", ");

    const stats = document.createElement("p");
    stats.textContent = `Total Stats: ${total}`;

    card.appendChild(image);
    card.appendChild(name);
    card.appendChild(types);
    card.appendChild(stats);

    return card;
}

function addBattle(first, second) {
    const firstTotal = getTotal(first);
    const secondTotal = getTotal(second);

    const battle = document.createElement("article");
    battle.className = "battle";

    const result = document.createElement("h3");

    if (firstTotal > secondTotal) {
        result.textContent = `${first.name} wins!`;
    } else if (secondTotal > firstTotal) {
        result.textContent = `${second.name} wins!`;
    } else {
        result.textContent = "It's a tie!";
    }

    const firstCard = createPokemonCard(
        first, firstTotal, firstTotal > secondTotal
    );

    const secondCard = createPokemonCard(
        second, secondTotal, secondTotal > firstTotal
    );

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
        battle.remove();
        updateCount();
    });

    battle.appendChild(result);
    battle.appendChild(firstCard);
    battle.appendChild(secondCard);
    battle.appendChild(removeButton);

    battleLog.appendChild(battle);
    updateCount();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const firstName = firstInput.value.trim().toLowerCase();
    const secondName = secondInput.value.trim().toLowerCase();

    if (!firstName || !secondName) {
        message.textContent = "Please enter both Pokemon names.";
        return;
    }

    if (firstName === secondName) {
        message.textContent = "Choose two different Pokemon.";
        return;
    }

    firstInput.value = "";
    secondInput.value = "";
    message.textContent = "";

    try {
        const [first, second] = await Promise.all([
            getPokemon(firstName),
            getPokemon(secondName)
        ]);

        addBattle(first, second);
        message.textContent = "";
    } catch (error) {
        console.error(error);

        if (error.message.startsWith("NOT_FOUND:")) {
            const name = error.message.split(":")[1];
            message.textContent = `Could not find ${name}.`;
        } else {
            message.textContent = "PokeAPI couldn't be reached.";
        }
    }
});

clearAll.addEventListener("click", () => {
    battleLog.replaceChildren();
    message.textContent = "";
    updateCount();
});
