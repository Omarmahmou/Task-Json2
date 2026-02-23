const Tbody = document.getElementById("usersTable");
const useForm = document.getElementById("userForm");
const formTitle = document.getElementById("formTitle");

let emptyArray = [];

async function getApiData() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/users");
    const data = await res.json();
    emptyArray = data;
    renderUsers(emptyArray);
  } catch (error) {
    console.error("Error fetching users:", error);
  }
}

getApiData();

function renderUsers(users) {
  Tbody.innerHTML = "";
  users.forEach((user) => {
    Tbody.innerHTML += `
        <tr id="row-${user.id}">
        <td>${user.id}</td>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>
        <button  type="button" onclick="editUser(${user.id})">Edit</button>
        <button  type="button" onclick="deleteUser(${user.id})">Delete</button>
        </td>
        </tr>
        `;
  });
}

useForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const id = document.getElementById("userId").value;
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value.trim();

  let isValid = true;
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const emailError = document.getElementById("emailError");
  if (!emailPattern.test(email)) {
    emailError.textContent = "Please enter a valid email address";
    isValid = false;
  } else {
    emailError.textContent = "";
  }

  try {
    if (id) {
      await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, email }),
      });

      emptyArray = emptyArray.map((user) =>
        user.id == id ? { ...user, name, email } : user,
      );
    } else {
      const res = await fetch("https://jsonplaceholder.typicode.com/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      const newUser = await res.json();

      emptyArray.push({
        ...newUser,
        id: emptyArray.length + 1,
      });
    }

    renderUsers(emptyArray);
    useForm.reset();
    document.getElementById("userId").value = "";
    formTitle.textContent = "Add User";
  } catch (error) {
    console.error("Error submitting form:", error);
  }
});

function editUser(id) {
  const row = document.getElementById(`row-${id}`);
  const user = emptyArray.find((u) => u.id === id);

  row.innerHTML = `
    <td>${user.id}</td>
    <td>
      <input type="text" id="edit-name-${id}" value="${user.name}" />
    </td>
    <td>
      <input type="email" id="edit-email-${id}" value="${user.email}" />
    </td>
  
      <button onclick="saveUser(${id})">Save</button>
    </td>
  `;
}
async function saveUser(id) {
  const newName = document.getElementById(`edit-name-${id}`).value;
  const newEmail = document.getElementById(`edit-email-${id}`).value;

  try {
    await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: newName, email: newEmail }),
    });

    emptyArray = emptyArray.map((user) =>
      user.id === id ? { ...user, name: newName, email: newEmail } : user,
    );

    renderUsers(emptyArray);
  } catch (error) {
    console.error("Error saving user:", error);
  }
}
async function deleteUser(id) {
  const del = window.confirm("Are you sure you want to delete this item?");
  if (del) {
    try {
      await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
        method: "DELETE",
      });
      emptyArray = emptyArray.filter((user) => user.id !== id);
      renderUsers(emptyArray);
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  } else {
    return false;
  }
}
