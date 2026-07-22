let contacts = [];

const savedContacts = localStorage.getItem("contacts");
if (savedContacts) {
  contacts = JSON.parse(savedContacts);
}

let editIndex = -1;
let searchValue = "";
const nameRegex = /^[A-Za-z ]{3,30}$/;
const phoneRegex = /^01[0125][0-9]{8}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactForm = document.getElementById("contactForm");
const contactName = document.getElementById("contactName");
const contactPhone = document.getElementById("contactPhone");
const contactEmail = document.getElementById("contactEmail");
const contactAddress = document.getElementById("contactAddress");
const contactGroup = document.getElementById("contactGroup");
const contactNotes = document.getElementById("contactNotes");
const favoriteCheck = document.getElementById("favoriteCheck");
const emergencyCheck = document.getElementById("emergencyCheck");
const contactsContainer = document.getElementById("contactsContainer");
const emptyState = document.getElementById("emptyState");
const favoritesContainer = document.getElementById("favoritesContainer");
const emergencyContainer = document.getElementById("emergencyContainer");
const cardTemplate = document.getElementById("contactCardTemplate");
const sidebarTemplate = document.getElementById("sidebarItemTemplate");
// These IDs match your HTML exactly -- this was the bug before
const totalContacts = document.getElementById("totalContacts");
const favoriteCount = document.getElementById("favoriteContacts");
const emergencyCount = document.getElementById("emergencyContacts");
const searchInput = document.getElementById("searchInput");

renderContacts();
renderSidebar();
updateStatistics();

contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const name = contactName.value;
  const phone = contactPhone.value;
  const email = contactEmail.value;
  const address = contactAddress.value;
  const group = contactGroup.value;
  const notes = contactNotes.value;
  const favourite = favoriteCheck.checked;
  const emergency = emergencyCheck.checked;

  if (!nameRegex.test(name)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Name",
      text: "Name must contain only letters and be between 3 and 30 characters.",
    });
    return;
  }

  if (!phoneRegex.test(phone)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Phone",
      text: "Please enter a valid Egyptian phone number.",
    });
    return;
  }

  if (email !== "" && !emailRegex.test(email)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Email",
      text: "Please enter a valid email address.",
    });
    return;
  }

  const isEditing = editIndex !== -1;
  const contact = {
    name: name,
    phone: phone,
    email: email,
    address: address,
    group: group,
    notes: notes,
    favourite: favourite,
    emergency: emergency,
  };

  if (editIndex === -1) {
    // Add New Contact
    contacts.push(contact);

    localStorage.setItem("contacts", JSON.stringify(contacts));

    renderContacts();
    renderSidebar();
    updateStatistics();

    contactForm.reset();

    const modal = bootstrap.Modal.getInstance(
      document.getElementById("contactModal"),
    );

    if (modal) modal.hide();

    Swal.fire({
      position: "center",
      icon: "success",
      title: "Contact added successfully!",
      showConfirmButton: false,
      timer: 1500,
    });
  } else {
    Swal.fire({
      title: "Do you want to save the changes?",
      icon: "question",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Save",
      denyButtonText: "Don't save",
    }).then((result) => {
      if (result.isConfirmed) {
        contacts[editIndex] = contact;

        localStorage.setItem("contacts", JSON.stringify(contacts));

        renderContacts();
        renderSidebar();
        updateStatistics();

        editIndex = -1;

        contactForm.reset();

        const modal = bootstrap.Modal.getInstance(
          document.getElementById("contactModal"),
        );

        if (modal) modal.hide();

        Swal.fire({
          icon: "success",
          title: "Saved!",
          text: "Contact updated successfully.",
          timer: 1500,
          showConfirmButton: false,
        });
      } else if (result.isDenied) {
        editIndex = -1;

        contactForm.reset();

        const modal = bootstrap.Modal.getInstance(
          document.getElementById("contactModal"),
        );

        if (modal) modal.hide();

        Swal.fire({
          icon: "info",
          title: "Changes were not saved",
          timer: 1500,
          showConfirmButton: false,
        });
      }

     
    });

    return;
  }
});

function groupTagClass(group) {
  const g = (group || "").toLowerCase();
  if (g === "friends" || g === "work" || g === "others") return g;
  return "";
}

function renderContacts() {
  contactsContainer.innerHTML = "";

  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];
    if (
      !contact.name.toLowerCase().includes(searchValue) &&
      !contact.phone.includes(searchValue)
    ) {
      continue;
    }
    const node = cardTemplate.content.cloneNode(true);
    const card = node.querySelector(".contact-card");
    card.dataset.id = i;

    node.querySelector(".avatar-initial").textContent = contact.name
      .charAt(0)
      .toUpperCase();

    node
      .querySelector(".favorite-badge")
      .classList.toggle("d-none", !contact.favourite);
    node
      .querySelector(".emergency-badge")
      .classList.toggle("d-none", !contact.emergency);

    node.querySelector(".contact-name").textContent = contact.name;
    node.querySelector(".phone-number").textContent = contact.phone;

    const emailRow = node.querySelector(".email-detail");
    if (contact.email && contact.email.trim() !== "") {
      node.querySelector(".email-text").textContent = contact.email;
    } else {
      emailRow.classList.add("d-none");
    }

    const addressRow = node.querySelector(".address-detail");
    if (contact.address && contact.address.trim() !== "") {
      node.querySelector(".address-text").textContent = contact.address;
    } else {
      addressRow.classList.add("d-none");
    }

    const groupTag = node.querySelector(".group-tag");
    if (contact.group) {
      groupTag.textContent = contact.group;
      const cls = groupTagClass(contact.group);
      if (cls) groupTag.classList.add(cls);
    } else {
      groupTag.classList.add("d-none");
    }
    node
      .querySelector(".emergency-tag")
      .classList.toggle("d-none", !contact.emergency);

    node.querySelector(".call-btn").addEventListener("click", () => {
      window.location.href = "tel:" + contact.phone;
    });
    node.querySelector(".email-btn").addEventListener("click", () => {
      if (contact.email) window.location.href = "mailto:" + contact.email;
    });

    const starBtn = node.querySelector(".star-btn");
    starBtn.classList.toggle("active", !!contact.favourite);
    starBtn.querySelector("i").className = contact.favourite
      ? "fa-solid fa-star"
      : "fa-regular fa-star";
    starBtn.addEventListener("click", () => toggleFavourite(i));

    const heartBtn = node.querySelector(".heart-btn");
    heartBtn.classList.toggle("active", !!contact.emergency);
    heartBtn.querySelector("i").className = contact.emergency
      ? "fa-solid fa-heart"
      : "fa-regular fa-heart";
    heartBtn.addEventListener("click", () => toggleEmergency(i));

    node
      .querySelector(".edit-btn")
      .addEventListener("click", () => editContact(i));
    node
      .querySelector(".delete-btn")
      .addEventListener("click", () => deleteContact(i));

    contactsContainer.appendChild(node);
  }

  if (emptyState) {
    emptyState.classList.toggle("d-none", contacts.length !== 0);
  }
}

function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      // Delete the contact
      contacts.splice(index, 1);

      // Save to Local Storage
      localStorage.setItem("contacts", JSON.stringify(contacts));

      // Refresh UI
      renderContacts();
      renderSidebar();
      updateStatistics();

      // Success Alert
      Swal.fire({
        title: "Deleted!",
        text: "The contact has been deleted successfully.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

function renderSidebar() {
  favoritesContainer.innerHTML = "";
  emergencyContainer.innerHTML = "";

  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];

    if (contact.favourite) {
      const favItem = sidebarTemplate.content.cloneNode(true);
      favItem.querySelector(".avatar-initial").textContent = contact.name
        .charAt(0)
        .toUpperCase();
      favItem.querySelector(".sidebar-name").textContent = contact.name;
      favItem.querySelector(".sidebar-phone").textContent = contact.phone;
      favItem.querySelector(".sidebar-call-btn").href = "tel:" + contact.phone;
      favoritesContainer.appendChild(favItem);
    }

    if (contact.emergency) {
      const emItem = sidebarTemplate.content.cloneNode(true);
      emItem.querySelector(".avatar-initial").textContent = contact.name
        .charAt(0)
        .toUpperCase();
      emItem.querySelector(".sidebar-name").textContent = contact.name;
      emItem.querySelector(".sidebar-phone").textContent = contact.phone;
      const callBtn = emItem.querySelector(".sidebar-call-btn");
      callBtn.href = "tel:" + contact.phone;
      callBtn.classList.add("emergency-call");
      emergencyContainer.appendChild(emItem);
    }
  }
}

function toggleFavourite(index) {
  contacts[index].favourite = !contacts[index].favourite;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  renderContacts();
  renderSidebar();
  updateStatistics();
}

function toggleEmergency(index) {
  contacts[index].emergency = !contacts[index].emergency;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  renderContacts();
  renderSidebar();
  updateStatistics();
}

function editContact(index) {
  const contact = contacts[index];
  editIndex = index;
  contactName.value = contact.name;
  contactPhone.value = contact.phone;
  contactEmail.value = contact.email;
  contactAddress.value = contact.address;
  contactGroup.value = contact.group;
  contactNotes.value = contact.notes;
  favoriteCheck.checked = contact.favourite;
  emergencyCheck.checked = contact.emergency;

  const modal = new bootstrap.Modal(document.getElementById("contactModal"));
  modal.show();
}

function callContact(phone) {
  window.location.href = `tel:${phone}`;
}

function updateStatistics() {
  totalContacts.textContent = contacts.length;

  let favoriteTotal = 0;
  let emergencyTotal = 0;

  for (let i = 0; i < contacts.length; i++) {
    if (contacts[i].favourite) favoriteTotal++;
    if (contacts[i].emergency) emergencyTotal++;
  }

  favoriteCount.textContent = favoriteTotal;
  emergencyCount.textContent = emergencyTotal;
}
searchInput.addEventListener("input", function () {
  searchValue = this.value.toLowerCase();

  renderContacts();

  if (emptyState) {
    emptyState.classList.toggle("d-none", contacts.length !== 0);
  }
});
