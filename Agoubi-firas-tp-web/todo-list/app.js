(function () {
  "use strict";

  var STORAGE_KEY = "simple-todo-list";
  var form = document.getElementById("todo-form");
  var input = document.getElementById("new-todo");
  var list = document.getElementById("todo-list");
  var count = document.getElementById("remaining-count");
  var emptyState = document.getElementById("empty-state");
  var statusMessage = document.getElementById("status-message");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-button"));
  var tasks = [];
  var currentFilter = "all";

  function loadTasks() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return [];
      }

      var parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        throw new Error("Les données enregistrées ne sont pas une liste.");
      }

      return parsed.filter(function (task) {
        return task &&
          typeof task.id === "string" &&
          typeof task.text === "string" &&
          typeof task.completed === "boolean";
      });
    } catch (error) {
      statusMessage.textContent = "Les tâches enregistrées n’ont pas pu être lues. Vous pouvez commencer une nouvelle liste.";
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return true;
    } catch (error) {
      announce("La sauvegarde locale a échoué. Vos changements resteront visibles jusqu’à la fermeture de cette page.");
      return false;
    }
  }

  function announce(message) {
    statusMessage.textContent = "";
    window.setTimeout(function () {
      statusMessage.textContent = message;
    }, 20);
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function getVisibleTasks() {
    return tasks.filter(function (task) {
      if (currentFilter === "active") {
        return !task.completed;
      }
      if (currentFilter === "completed") {
        return task.completed;
      }
      return true;
    });
  }

  function updateCount() {
    var activeCount = tasks.filter(function (task) {
      return !task.completed;
    }).length;
    count.textContent = activeCount + (activeCount === 1 ? " tâche restante" : " tâches restantes");
  }

  function makeButton(label, className, text) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "icon-button " + className;
    button.textContent = text;
    button.setAttribute("aria-label", label);
    return button;
  }

  function beginEdit(task, item) {
    var text = item.querySelector(".todo-text");
    var editButton = item.querySelector(".edit-button");
    var deleteButton = item.querySelector(".delete-button");
    var checkbox = item.querySelector(".todo-checkbox");
    var originalText = task.text;
    var finished = false;
    var editInput = document.createElement("input");
    editInput.type = "text";
    editInput.maxLength = 500;
    editInput.className = "edit-input";
    editInput.value = originalText;
    editInput.setAttribute("aria-label", "Modifier la tâche : " + originalText);
    editInput.setAttribute("aria-describedby", "form-hint");
    text.replaceWith(editInput);
    editButton.hidden = true;
    deleteButton.hidden = true;
    checkbox.disabled = true;
    editInput.focus();
    editInput.select();

    function finishEdit(save) {
      if (finished || !item.contains(editInput)) {
        return;
      }
      var newText = editInput.value.trim();
      if (save && !newText) {
        announce("Une tâche ne peut pas être vide. Saisissez un texte ou annulez la modification.");
        editInput.focus();
        return;
      }
      finished = true;
      if (save) {
        task.text = newText;
        saveTasks();
        announce("Tâche modifiée.");
      } else {
        task.text = originalText;
        announce("Modification annulée.");
      }
      render();
    }

    editInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        finishEdit(true);
      } else if (event.key === "Escape") {
        event.preventDefault();
        finishEdit(false);
      }
    });
    editInput.addEventListener("blur", function () {
      finishEdit(true);
    });
  }

  function render() {
    list.replaceChildren();
    var visibleTasks = getVisibleTasks();

    visibleTasks.forEach(function (task) {
      var item = document.createElement("li");
      item.className = "todo-item" + (task.completed ? " is-completed" : "");

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", (task.completed ? "Réactiver : " : "Terminer : ") + task.text);
      checkbox.addEventListener("change", function () {
        task.completed = checkbox.checked;
        saveTasks();
        updateCount();
        render();
        announce(task.completed ? "Tâche terminée." : "Tâche réactivée.");
      });

      var taskText = document.createElement("span");
      taskText.className = "todo-text";
      taskText.textContent = task.text;

      var actions = document.createElement("div");
      actions.className = "item-actions";
      var editButton = makeButton("Modifier : " + task.text, "edit-button", "Modifier");
      editButton.addEventListener("click", function () {
        beginEdit(task, item);
      });
      var deleteButton = makeButton("Supprimer : " + task.text, "delete-button", "Supprimer");
      deleteButton.addEventListener("click", function () {
        tasks = tasks.filter(function (candidate) {
          return candidate.id !== task.id;
        });
        saveTasks();
        render();
        announce("Tâche supprimée.");
      });

      actions.append(editButton, deleteButton);
      item.append(checkbox, taskText, actions);
      list.appendChild(item);
    });

    updateCount();
    emptyState.hidden = visibleTasks.length > 0;
    if (visibleTasks.length === 0) {
      if (tasks.length === 0) {
        emptyState.textContent = "Votre liste est vide. Ajoutez une première tâche pour commencer.";
      } else if (currentFilter === "active") {
        emptyState.textContent = "Aucune tâche active. Toutes vos tâches sont terminées.";
      } else {
        emptyState.textContent = "Aucune tâche terminée pour le moment.";
      }
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (!text) {
      announce("Saisissez une tâche avant de l’ajouter.");
      input.focus();
      return;
    }

    tasks.push({ id: createId(), text: text, completed: false });
    saveTasks();
    input.value = "";
    render();
    input.focus();
    announce("Tâche ajoutée.");
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentFilter = button.getAttribute("data-filter");
      filterButtons.forEach(function (filterButton) {
        var selected = filterButton === button;
        filterButton.classList.toggle("is-selected", selected);
        filterButton.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      render();
    });
  });

  tasks = loadTasks();
  render();
})();
