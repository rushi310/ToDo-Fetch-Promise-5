const todoForm = document.getElementById("todoForm");
const todoControl = document.getElementById("todo");
const completedControl = document.getElementById("completed");
const userIdControl = document.getElementById("userId");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const todoContainer = document.getElementById("todoContainer");
const spinner = document.getElementById("spinner");

const BASE_URL = "https://jsonplaceholder.typicode.com/todos";

function snackbar(title, icon) {
    Swal.fire({title, icon, timer: 3000});
}

function setLoading(isLoading) {
    spinner.classList.toggle("d-none", !isLoading);
}

function createSingleTodoCard(todo){
    return `
    <div class="col-md-4 mt-4" id="${todo.id}">
            <div class="card">
                <div class="card-header"><h3>UserId: ${todo.userId}</h3></div>
                <div class="card-body">
                    <p>${todo.title}</p>
                    <strong>${todo.completed}</strong>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>
    `;
}

function createTodoCards(arr) {
    const limited = arr.slice(0, 10);
    const html = limited.slice().reverse().map(createSingleTodoCard).join("");
    todoContainer.innerHTML = html;
}

function fetchTodos() {
    setLoading(true);
    fetch(BASE_URL)
        .then((res)=>{
            if(!res.ok) throw new Error(`Error fetching todos(status ${res.status})`);
            return res.json();
        })
        .then((data)=>{
            createTodoCards(data);
        })
        .catch((error)=>{
            console.error(error);
            snackbar("Error fetching todos", "error");
        })
        .finally(()=>{
            setLoading(false);
        });
}

function onTodoAdd(event) {
    event.preventDefault();
    const title = todoControl.value.trim();
    if(!title){
        snackbar("Todo text is required", "warning");
        return;
    }
    const todoObj = {
        title,
        completed: completedControl.value === "true",
        userId: Number(userIdControl.value),
    };
    setLoading(true);
    fetch(BASE_URL,{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(todoObj),
    })
        .then((res)=>{
            if(!res.ok) throw new Error(`Error creating todo (status ${res.status})`);
            return res.json();
        })
        .then((newTodo)=>{
            todoContainer.insertAdjacentHTML("afterbegin", createSingleTodoCard(newTodo));
            todoForm.reset();
            snackbar("Todo created successfully", "success");
        })
        .catch((error)=>{
            console.error(error);
            snackbar("Error creating todo", "error");
        })
        .finally(()=>{
            setLoading(false);
        });
}

function onEdit(element){
    const todoId = element.closest(".col-md-4").id;
    setLoading(true);
    fetch(`${BASE_URL}/${todoId}`)
        .then((res)=>{
            if(!res.ok) throw new Error(`Error fetching too(status ${res.status})`);
            return res.json();
        })
        .then((todo)=>{
            todoControl.value = todo.title;
            completedControl.value = String(todo.completed);
            userIdControl.value = todo.userId;
            updateBtn.dataset.id = todo.id;
            addBtn.classList.add("d-none");
            updateBtn.classList.remove("d-none");
            todoForm.scrollIntoView({behavior: "smooth"});
        })
        .catch((error)=>{
            console.error(error);
            snackbar("Error fetching todo", "error");
        })
        .finally(()=>{
            setLoading(false);
        });
}

function resetFormToAddMode() {
    todoForm.reset();
        addBtn.classList.remove("d-none");
        updateBtn.classList.add("d-none");
        delete updateBtn.dataset.id;
}

function onTodoUpdate() {
    const todoId = updateBtn.dataset.id;
    if(!todoId){
        snackbar("No todo selected to update", "warning");
        return;
    }
    const title = todoControl.value.trim();
    if(!title){
        snackbar("Todo text is required", "warning");
        return;
    }
    const updatedObj = {
        title,
        completed: completedControl.value === "true",
        userId: Number(userIdControl.value), 
    };
    setLoading(true);
    fetch(`${BASE_URL}/${todoId}`,{
        method:"PATCH",
        headers:{"Content-Type": "application/json"},
        body: JSON.stringify(updatedObj),
    })
    .then((res)=>{
        if(!res.ok) throw new Error(`Error updating todo(status ${res.status})`);
        return res.json();
    })
    .then((updatedTodo)=>{
        const todoCard = document.getElementById(todoId);
        if(todoCard){
            todoCard.querySelector(".card-body p").textContent = updatedTodo.title;
            todoCard.querySelector(".card-body strong").textContent = updatedTodo.completed;
            todoContainer.prepend(todoCard)
        }
        snackbar("Todo updated successfully", "success");
        resetFormToAddMode();
    })
    .catch((error)=>{
        console.error(error);
        snackbar("Error updating todo", "error");
    })
    .finally(()=>{
        setLoading(false);
    });
}

function onRemove(element) {
    const todoCard = element.closest(".col-md-4");
    const todoId = todoCard.id;
    setLoading(true);
    fetch(`${BASE_URL}/${todoId}`,{ method: "DELETE"})
        .then((res)=>{
            if(!res.ok) throw new Error(`Error deleting todo(status ${res.status})`);
            todoCard.remove();
            snackbar("Todo deleted successfully", "success");
        })
        .catch((error)=>{
            console.error(error);
            snackbar("Error deleting todo", "error");
        })
        .finally(()=>{
            setLoading(false);
        });
}

fetchTodos();
todoForm.addEventListener("submit", onTodoAdd);
updateBtn.addEventListener("click", onTodoUpdate);