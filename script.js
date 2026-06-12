const transactionForm = document.getElementById("transactionForm");
const itemNameInput = document.getElementById("itemName");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const customCategoryInput = document.getElementById("customCategory");
const transactionList = document.getElementById("transactionList");
const totalBalance = document.getElementById("totalBalance");
const chartCanvas = document.getElementById("expenseChart");
const sortTransaction = document.getElementById("sortTransaction");
const themeToggle = document.getElementById("themeToggle");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let isDarkMode = JSON.parse(localStorage.getItem("darkMode")) || false;
let expenseChart;

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatMoney(amount) {
  return "$" + amount.toFixed(2);
}

function updateTotalBalance() {
  const total = transactions.reduce((sum, item) => sum + item.amount, 0);
  totalBalance.textContent = formatMoney(total);
}

function getSortedTransactions() {
  const sorted = [...transactions];

  if (sortTransaction.value === "amount") {
    sorted.sort((a, b) => b.amount - a.amount);
  }

  if (sortTransaction.value === "category") {
    sorted.sort((a, b) => a.category.localeCompare(b.category));
  }

  return sorted;
}

function renderTransactions() {
  transactionList.innerHTML = "";

  const sortedTransactions = getSortedTransactions();

  if (sortedTransactions.length === 0) {
    transactionList.innerHTML = `<li class="empty-message">No transactions yet.</li>`;
    return;
  }

  sortedTransactions.forEach((transaction) => {
    const li = document.createElement("li");
    li.className = "transaction-item";

    li.innerHTML = `
      <div>
        <p class="transaction-name">${transaction.name}</p>
        <p class="transaction-amount">${formatMoney(transaction.amount)}</p>
        <span class="transaction-category">${transaction.category}</span>
      </div>

      <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
        Delete
      </button>
    `;

    transactionList.appendChild(li);
  });
}

function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  updateApp();
}

function getCategoryTotals() {
  const totals = {};

  transactions.forEach((transaction) => {
    if (!totals[transaction.category]) {
      totals[transaction.category] = 0;
    }

    totals[transaction.category] += transaction.amount;
  });

  return totals;
}

function updateChart() {
  const categoryTotals = getCategoryTotals();
  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  if (expenseChart) {
    expenseChart.destroy();
  }

  expenseChart = new Chart(chartCanvas, {
    type: "pie",
    data: {
      labels: labels,
      datasets: [
        {
          data: values,
          backgroundColor: [
            "#2ecc71",
            "#3498db",
            "#e67e22",
            "#9b59b6",
            "#e74c3c",
            "#f1c40f",
          ],
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

function addTransaction(event) {
  event.preventDefault();

  const name = itemNameInput.value.trim();
  const amount = Number(amountInput.value);
  const selectedCategory = categoryInput.value;
  const customCategory = customCategoryInput.value.trim();

  const category = customCategory || selectedCategory;

  if (name === "" || amountInput.value === "" || category === "") {
    alert("Please fill in all fields.");
    return;
  }

  if (amount <= 0) {
    alert("Amount must be greater than 0.");
    return;
  }

  const newTransaction = {
    id: Date.now(),
    name: name,
    amount: amount,
    category: category,
  };

  transactions.push(newTransaction);
  saveTransactions();

  transactionForm.reset();
  updateApp();
}

function applyTheme() {
  if (isDarkMode) {
    document.body.classList.add("dark");
    themeToggle.textContent = "Light Mode";
  } else {
    document.body.classList.remove("dark");
    themeToggle.textContent = "Dark Mode";
  }
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  localStorage.setItem("darkMode", JSON.stringify(isDarkMode));
  applyTheme();
}

function updateApp() {
  renderTransactions();
  updateTotalBalance();
  updateChart();
}

transactionForm.addEventListener("submit", addTransaction);
sortTransaction.addEventListener("change", renderTransactions);
themeToggle.addEventListener("click", toggleTheme);

applyTheme();
updateApp();
