// date = new Date().toISOString()
// console.log(date);

//initializing empty array which stores the expenses
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

//DOM references
const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const categorySelector = document.getElementById("categorySelector");
const dateInput = document.getElementById("date");
const noteInput = document.getElementById("note");
const tableBody = document.getElementById("table-body");
const totalAmount = document.getElementById("total-amount");

const addExpense = document.getElementById("Submit-expense");
const periodFilter = document.getElementById("period");

function buildExpenseRow(expense) {
  const row = document.createElement("tr");

  row.innerHTML = `
    <td>${expense.category}</td>
    <td>${expense.note}</td>
    <td>${expense.date}</td>
    <td>$${expense.amount.toFixed(2)}</td>
    <td>
      <button class="delete-btn" data-id="${expense.id}">
        Delete
      </button>
    </td>
  `;

  return row;
}

function render(expenseList = expenses) {
  tableBody.innerHTML = "";

  if (expenseList.length === 0) {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td colspan="5">
        No expenses added - add one expense above
      </td>
    `;

    tableBody.appendChild(row);
  } else {
    expenseList.forEach((expense) => {
      tableBody.appendChild(buildExpenseRow(expense));
    });
  }

  const total = expenseList.reduce((sum, expense) => {
    return sum + expense.amount;
  }, 0);

  totalAmount.textContent = `$${total.toFixed(2)}`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = parseFloat(amountInput.value);

  if (Number.isNaN(amount) || amount <= 0) {
    alert("Please enter an amount greater than 0");
    return;
  }

  const newExpense = {
    id: "e" + Date.now(),
    category: categorySelector.value,
    note: noteInput.value.trim(),
    date: dateInput.value || new Date().toISOString().slice(0, 10),
    amount,
  };

  expenses.push(newExpense);

  localStorage.setItem("expenses", JSON.stringify(expenses));

  applyFilter();

  form.reset();

  dateInput.value = new Date().toISOString().slice(0, 10);
});

tableBody.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {
    const id = event.target.dataset.id;

    expenses = expenses.filter((expense) => expense.id !== id);

    localStorage.setItem("expenses", JSON.stringify(expenses));

    applyFilter();
  }
});

function applyFilter() {
  const selectedPeriod = periodFilter.value;

  const today = new Date();

  let filteredExpenses = expenses;

  switch (selectedPeriod) {
    case "daily":
      filteredExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);

        return expenseDate.toDateString() === today.toDateString();
      });

      break;

    case "weekly":
      filteredExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);

        const diffDays = (today - expenseDate) / (1000 * 60 * 60 * 24);

        return diffDays >= 0 && diffDays < 7;
      });

      break;

    case "monthly":
      filteredExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);

        return (
          expenseDate.getMonth() === today.getMonth() &&
          expenseDate.getFullYear() === today.getFullYear()
        );
      });

      break;

    case "yearly":
      filteredExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);

        return expenseDate.getFullYear() === today.getFullYear();
      });

      break;

    case "all":

    default:
      filteredExpenses = expenses;
  }

  render(filteredExpenses);
}

periodFilter.addEventListener("change", applyFilter);
dateInput.value = new Date().toISOString().slice(0, 10);

applyFilter();
