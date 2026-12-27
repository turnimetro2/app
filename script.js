
function renderCambioTurno() {
  const container = ct_container;
  container.innerHTML = "";

  // Il primo utente rimane sempre quello autenticato
  if (ctUsers.length > 0 && currentUser) {
    ctUsers[0].user = currentUser.username;
  }

  ctUsers.forEach((u, index) => {
    const row = document.createElement("div");
    row.className = "row";

    const colUser = document.createElement("div");

    let options = `<option value="">Seleziona collega</option>`;

    allUsers.forEach(name => {
      options += `<option value="${name}" ${name === u.user ? "selected" : ""}>${name}</option>`;
    });

    // Blocca esclusivamente il primo menu
    const disabled = index === 0 ? "disabled" : "";

    colUser.innerHTML = `
      <select data-index="${index}" class="ct_user" ${disabled}>
        ${options}
      </select>
    `;

    const turnoCiclazione =
      ct_date.value && u.user
        ? (getRealTurno(u.user, ct_date.value) || "")
        : "";

    const colTurno = document.createElement("div");

    colTurno.innerHTML = `
      <div class="ct_turni_wrapper">
        <input
          type="text"
          class="ct_turno_reale"
          data-index="${index}"
          value="${turnoCiclazione}"
          disabled
        >

        <input
          type="text"
          class="ct_turno"
          maxlength="3"
          data-index="${index}"
          placeholder="Turno"
          value="${u.turno || ""}"
        >
      </div>
    `;

    row.appendChild(colUser);
    row.appendChild(colTurno);

    // Pulsante elimina solo dalla terza riga in poi
    const colRemove = document.createElement("div");

    if (index >= 2) {
      colRemove.innerHTML = `
        <button class="ct_remove" data-index="${index}">X</button>
      `;
    }

    row.appendChild(colRemove);
    container.appendChild(row);
  });

  // Selezione colleghi
  document.querySelectorAll(".ct_user").forEach(sel => {
    sel.addEventListener("change", e => {

      clearRiepilogo();

      const i = Number(e.target.dataset.index);

      // Protezione aggiuntiva: il primo utente non cambia
      if (i === 0) {
        e.target.value = currentUser.username;
        return;
      }

      const username = e.target.value;
      ctUsers[i].user = username;

      updateRealTurns();

      if (!username) return;

      const details = window.userDetails?.[username] || {};

      const missingEmail = !details.email;
      const missingMat = !details.matricola;

      if (missingEmail && missingMat) {
        toast(`Attenzione!\n${username} non ha registrato né email né matricola`);
      } else if (missingEmail) {
        toast(`Attenzione!\n${username} non ha registrato l'email`);
      } else if (missingMat) {
        toast(`Attenzione!\n${username} non ha registrato la matricola`);
      }
    });
  });

  // Inserimento turni
  document.querySelectorAll(".ct_turno").forEach(inp => {
    inp.addEventListener("input", e => {

      clearRiepilogo();

      const i = Number(e.target.dataset.index);
      ctUsers[i].turno = e.target.value.trim();
    });
  });

  // Eliminazione righe
  document.querySelectorAll(".ct_remove").forEach(btn => {
    btn.addEventListener("click", e => {

      clearRiepilogo();

      const i = Number(e.target.dataset.index);

      // Non permette mai di eliminare il primo utente
      if (i < 2) return;

      ctUsers.splice(i, 1);
      renderCambioTurno();
    });
  });
}
