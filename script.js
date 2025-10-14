let data = [];
let editIndex = null;
const tableBody = document.querySelector("#dataTable tbody");
const modal = document.getElementById("editModal");
const previewImg = document.getElementById("previewImg");
const baseUrl = "https://ideiacamisetas.s3.us-east-1.amazonaws.com/";

// === Carregar do localStorage ===
window.onload = () => {
  const stored = localStorage.getItem("crudData");
  if (stored) {
    data = JSON.parse(stored);
    renderTable();
  }
};

// === Leitura CSV ===
document.getElementById("fileInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (evt) {
    const lines = evt.target.result
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l);
    const headers = lines[0].split(",");
    const required = ["id", "nome", "imagem", "categoria", "tag", "novo"];
    if (!required.every((h) => headers.includes(h))) {
      alert("CSV inválido. Colunas obrigatórias ausentes.");
      return;
    }
    data = lines.slice(1).map((l) => {
      const cols = l.split(",");
      return {
        id: cols[0],
        nome: cols[1],
        imagem: cols[2],
        categoria: cols[3],
        tag: cols[4],
        novo: cols[5] === "true",
      };
    });
    renderTable();
  };
  reader.readAsText(file);
});

// === Renderizar Tabela ===
function renderTable() {
  tableBody.innerHTML = "";
  data.forEach((item, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
        <td>${item.id}</td>
        <td>${item.nome}</td>
        <td>${item.categoria}</td>
        <td>${item.tag}</td>
        <td><img src="${baseUrl}${item.imagem}" alt="img"></td>
        <td>${item.novo ? "Sim" : "Não"}</td>
        <td data-label="Ações">
            <div class="actions">
                <button onclick="openEditModal(${index})">Editar</button>
                <button class="danger" onclick="deleteRow(${index})">Excluir</button>
            </div>
        </td>
      `;
    tableBody.appendChild(row);
  });
}

// === Abrir Modal de Edição ===
function openEditModal(index = null) {
  let modalTile = document.getElementById("modalTitle");
  editIndex = index;
  if (index !== null) {
    const item = data[index];
    modalTile.innerText = "Editar Registro";
    document.getElementById("editId").value = item.id;
    document.getElementById("editNome").value = item.nome;
    document.getElementById("editImagem").value = item.imagem;
    document.getElementById("editCategoria").value = item.categoria;
    document.getElementById("editTag").value = item.tag;
    document.getElementById("editNovo").checked = item.novo;
    previewImg.src = baseUrl + item.imagem || "no-image.webp";
  } else {
    modalTile.innerText = "Criar Registro";
    document
      .querySelectorAll("#editModal input[type='text']")
      .forEach((i) => (i.value = ""));
    document.getElementById("editNovo").checked = false;
    previewImg.src = "no-image.webp";
  }
  modal.style.display = "block";
}

// === Atualizar Prévia de Imagem ===
document.getElementById("editImagem").addEventListener("input", (e) => {
  previewImg.src = baseUrl + e.target.value;
});

// === Fechar Modal ===
document.querySelector(".close").onclick = () => (modal.style.display = "none");
window.onclick = (e) => {
  if (e.target === modal) modal.style.display = "none";
};

// === Salvar Alterações ===
document.getElementById("saveChangesBtn").addEventListener("click", () => {
  const newData = {
    id: document.getElementById("editId").value.trim(),
    nome: document.getElementById("editNome").value.trim(),
    imagem: document.getElementById("editImagem").value.trim(),
    categoria: document.getElementById("editCategoria").value.trim(),
    tag: document.getElementById("editTag").value.trim(),
    novo: document.getElementById("editNovo").checked,
  };
  if (!newData.id || !newData.nome) {
    alert("Campos obrigatórios: ID e Nome");
    return;
  }
  if (editIndex !== null) {
    data[editIndex] = newData;
  } else {
    data.push(newData);
  }
  data.sort((a, b) => a.id.localeCompare(b.id, "pt", { numeric: true }));
  renderTable();
  modal.style.display = "none";
});

document.getElementById("saveBtn").addEventListener("click", () => save());
document
  .getElementById("exportCsvBtn")
  .addEventListener("click", () => exportCSV());
document
  .getElementById("exportJsonBtn")
  .addEventListener("click", () => exportJSON());

// === Inserir Linha ===
document
  .getElementById("addRowBtn")
  .addEventListener("click", () => openEditModal(null));

// === Excluir linha ===
window.deleteRow = (index) => {
  if (confirm("Deseja realmente excluir este registro?")) {
    data.splice(index, 1);
    renderTable();
  }
  save();
};

// === Salvar no LocalStorage ===
function save() {
  localStorage.setItem("crudData", JSON.stringify(data));
  alert("Dados salvos localmente!");
}

// === Exportar CSV ===
function exportCSV() {
  if (!data.length) return alert("Nada para exportar");
  const header = "id,nome,imagem,categoria,tag,novo\n";
  const rows = data.map(
    (i) => `${i.id},${i.nome},${i.imagem},${i.categoria},${i.tag},${i.novo}`
  );
  const blob = new Blob([header + rows.join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "dados.csv";
  a.click();
  localStorage.clear();
}

// === Exportar JSON ===
function exportJSON() {
  if (!data.length) return alert("Nada para exportar");
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "dados.json";
  a.click();
  localStorage.clear();
}
