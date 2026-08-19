const API_URL = "https://api-tarefas-bcit.onrender.com";

const tituloTarefa = document.getElementById("titulo-tarefa");
const descricaoTarefa = document.getElementById("descricao-tarefa");
const botaoCriar = document.getElementById("botao-criar");
const contadorTarefas = document.getElementById("contador-tarefas");

// MAPA DE PRIORIDADES (número -> classe de cor do badge)
const CLASSES_PRIORIDADE = [
    "badge-prioridade-baixa",
    "badge-prioridade-media",
    "badge-prioridade-alta",
    "badge-prioridade-urgente"
];


let categoriasCache = [];

async function carregarCategorias() {
    try {
        const response = await fetch(`${API_URL}/categorias`);
        const data = await response.json();

        if (data.isSuccess) {
            categoriasCache = data.categorias;
        }
    } catch (erro) {
        console.error("Erro ao carregar categorias:", erro);
    }
}

async function carregarTarefas() {

    const listaTarefas = document.getElementById("lista-tarefas");

    let data;

    try {
        const response = await fetch(`${API_URL}/tarefas`);

        if (!response.ok) {
            throw new Error(`Erro HTTP ${response.status}`);
        }

        data = await response.json();
    } catch (erro) {
        console.error("Erro ao carregar tarefas:", erro);

        listaTarefas.innerHTML = "";

        const mensagemErro = document.createElement("div");

        mensagemErro.classList.add("estado-erro");
        mensagemErro.textContent = "Não foi possível carregar as tarefas. Tente novamente em instantes.";
        listaTarefas.appendChild(mensagemErro);

        contadorTarefas.textContent = "";
        return;
    }

    listaTarefas.innerHTML = "";

    // CONTADOR DE TAREFAS
    const total = data.tarefas.length;
    contadorTarefas.textContent = total === 1
        ? "1 tarefa"
        : `${total} tarefas`;

    // ESTADO VAZIO
    if (total === 0) {
        const vazio = document.createElement("div");

        vazio.classList.add("estado-vazio");
        vazio.textContent = "Nenhuma tarefa por aqui ainda. Crie a primeira acima!";
        listaTarefas.appendChild(vazio);
        return;
    }

    data.tarefas.forEach(tarefa => {
        const card = document.createElement("div");

        card.classList.add("card");

        if (tarefa.concluida) {
            card.classList.add("concluida");
        }

        // TÍTULO
        const titulo = document.createElement("h2");

        titulo.textContent = tarefa.titulo;
        card.appendChild(titulo);

        // DESCRIÇÃO
        const descricao = document.createElement("p");

        descricao.textContent = tarefa.descricao;
        card.appendChild(descricao);

        // CATEGORIA
        if (tarefa.categoriaNome) {
            const categoria = document.createElement("p");

            categoria.textContent = `Categoria: ${tarefa.categoriaNome}`;
            card.appendChild(categoria);
        }

        // ETIQUETAS
        if (tarefa.etiquetas.length > 0) {
            const containerEtiquetas = document.createElement("div");

            containerEtiquetas.classList.add("badges");

            tarefa.etiquetas.forEach(etiqueta => {
                const etiquetaElemento = document.createElement("span");

                etiquetaElemento.textContent = etiqueta.nome;
                etiquetaElemento.classList.add("etiqueta");
                etiquetaElemento.style.backgroundColor = etiqueta.cor;
                containerEtiquetas.appendChild(etiquetaElemento);
            });

            card.appendChild(containerEtiquetas);
        }


        // DATA DE VENCIMENTO
        if (tarefa.dataVencimento) {
            const data = new Date(tarefa.dataVencimento);

            const dia = String(data.getDate()).padStart(2, "0");
            const mes = String(data.getMonth() + 1).padStart(2, "0");
            const ano = data.getFullYear();

            const dataFormatada = `${dia}/${mes}/${ano}`;
            const vencimento = document.createElement("p");

            vencimento.textContent = `Vencimento: ${dataFormatada}`;
            card.appendChild(vencimento);
        }


        // RESPONSÁVEL
        if (tarefa.responsavel) {
            const responsavel = document.createElement("p");

            responsavel.textContent = `Responsável: ${tarefa.responsavel}`;
            card.appendChild(responsavel);
        }


        // BADGES: PRIORIDADE, STATUS E ATRASO
        const containerBadges = document.createElement("div");

        containerBadges.classList.add("badges");

        const prioridade = document.createElement("span");

        prioridade.textContent = tarefa.prioridadeNome;
        prioridade.classList.add(
            "badge",
            CLASSES_PRIORIDADE[tarefa.prioridade] ?? "badge-prioridade-baixa"
        );
        containerBadges.appendChild(prioridade);

        const status = document.createElement("span");

        if (tarefa.concluida) {
            status.textContent = "Concluída";
            status.classList.add("badge", "badge-status-concluida");
        } else {
            status.textContent = "Pendente";
            status.classList.add("badge", "badge-status-pendente");
        }

        containerBadges.appendChild(status);

        if (tarefa.atrasada) {
            const atraso = document.createElement("span");

            atraso.textContent = `Atrasada: ${tarefa.diasAtraso} dias`;
            atraso.classList.add("badge", "badge-atraso");
            containerBadges.appendChild(atraso);
        }

        card.appendChild(containerBadges);


        // CONTAINER DOS BOTÕES
        const botoes = document.createElement("div");

        botoes.classList.add("botoes");


        // BOTÃO CONCLUIR
        const botaoConcluir = document.createElement("button");

        botaoConcluir.textContent = "Concluir";
        botaoConcluir.classList.add("botao-concluir");

        if (tarefa.concluida) {
            botaoConcluir.disabled = true;
        }

        botaoConcluir.addEventListener("click", () => {

            concluirTarefa(tarefa.id);
        });


        // BOTÃO EDITAR
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.classList.add("botao-editar");
        botaoEditar.addEventListener("click", () => {

            const novoTitulo = prompt(
                "Digite o novo título:",
                tarefa.titulo
            );

            const novaDescricao = prompt(
                "Digite a nova descrição:",
                tarefa.descricao
            );

            const novaPrioridade = prompt(
                "Escolha a prioridade:\n0 - Baixa\n1 - Média\n2 - Alta\n3 - Urgente",
                tarefa.prioridade
            );

            const listaCategorias = categoriasCache.length > 0
                ? categoriasCache.map(c => `${c.id} - ${c.nome}`).join("\n")
                : "Nenhuma categoria cadastrada";

            const novaCategoria = prompt(
                `Escolha a categoria:\n${listaCategorias}\n\n(Deixe em branco para remover a categoria)`,
                tarefa.categoriaId ?? ""
            );

            const novoVencimento = prompt(
                "Digite a data de vencimento (AAAA-MM-DD):",
                tarefa.dataVencimento
                    ? tarefa.dataVencimento.substring(0, 10)
                    : ""
            );

            if (novoTitulo && novaDescricao) {
                editarTarefa(
                    tarefa.id,
                    novoTitulo,
                    novaDescricao,
                    Number(novaPrioridade),
                    novaCategoria
                        ? Number(novaCategoria)
                        : null,
                    novoVencimento || null
                );
            }
        });

        // BOTÃO EXCLUIR
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.classList.add("botao-excluir");
        botaoExcluir.addEventListener("click", () => {
            const confirmar = confirm(`Tem certeza que deseja excluir "${tarefa.titulo}"?`);

            if (confirmar) {
                excluirTarefa(tarefa.id);
            }
        });


        // COLOCANDO OS BOTÕES NO CONTAINER
        botoes.appendChild(botaoConcluir);
        botoes.appendChild(botaoEditar);
        botoes.appendChild(botaoExcluir);

        // COLOCANDO OS BOTÕES NO CARD
        card.appendChild(botoes);

        // COLOCANDO O CARD NA LISTA
        listaTarefas.appendChild(card);

    });
}

async function concluirTarefa(id) {
    try {
        const response = await fetch(
            `${API_URL}/concluir-tarefa/${id}`,
            {
                method: "PUT"
            }
        );

        const data = await response.json();

        console.log(data);
    } catch (erro) {
        console.error("Erro ao concluir tarefa:", erro);
        alert("Não foi possível concluir a tarefa. Tente novamente.");
        return;
    }

    carregarTarefas();
}

async function editarTarefa(
    id,
    titulo,
    descricao,
    prioridade,
    categoriaId,
    dataVencimento
) {

    const tarefa = {
        titulo: titulo,
        descricao: descricao,
        prioridade: prioridade,
        categoriaId: categoriaId,
        dataVencimento: dataVencimento
    };

    console.log("Enviando para API:", tarefa);

    try {
        const response = await fetch(
            `${API_URL}/tarefas/${id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(tarefa)
            }
        );

        console.log("Status:", response.status);

        const texto = await response.text();

        console.log("Resposta da API:", texto);

        if (!response.ok) {
            console.error("Erro ao atualizar tarefa.");
            alert("Não foi possível atualizar a tarefa. Tente novamente.");
            return;
        }

        if (texto) {
            const data = JSON.parse(texto);
            console.log(data);
        }
    } catch (erro) {
        console.error("Erro ao atualizar tarefa:", erro);
        alert("Não foi possível atualizar a tarefa. Tente novamente.");
        return;
    }

    carregarTarefas();
}

async function excluirTarefa(id) {
    try {
        const response = await fetch(
            `${API_URL}/tarefas/${id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        console.log(data);
    } catch (erro) {
        console.error("Erro ao excluir tarefa:", erro);
        alert("Não foi possível excluir a tarefa. Tente novamente.");
        return;
    }

    carregarTarefas();
}

async function criarTarefa() {
    const titulo = tituloTarefa.value.trim();
    const descricao = descricaoTarefa.value.trim();

    if (!titulo) {
        alert("Digite um título para a tarefa.");
        return;
    }

    const tarefa = {
        titulo: titulo,
        descricao: descricao
    };

    try {
        const response = await fetch(
            `${API_URL}/tarefas`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(tarefa)
            }
        );

        const data = await response.json();

        console.log(data);
    } catch (erro) {
        console.error("Erro ao criar tarefa:", erro);
        alert("Não foi possível criar a tarefa. Tente novamente.");
        return;
    }

    // LIMPANDO O FORMULÁRIO
    tituloTarefa.value = "";
    descricaoTarefa.value = "";

    carregarTarefas();
}

botaoCriar.addEventListener(
    "click",
    criarTarefa
);

carregarTarefas();
carregarCategorias();
