let expenseChart = null;

function updateExpenseChart() {
    const categories = {};

    transactions.forEach(transaction => {
        if (transaction.type === "expense") {
            const category = transaction.category || "Other";
            categories[category] = (categories[category] || 0) + transaction.amount;
        }
    });

    const canvas = document.getElementById("expenseChart");
    if (!canvas || typeof Chart === "undefined") return;

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: [
                    "#7054c8",
                    "#20a477",
                    "#e45b68",
                    "#f2b84b",
                    "#4398d1"
                ],
                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
           plugins: {
    legend: {
        position: "bottom"
    },
    tooltip: {
        callbacks: {
            label: function(context) {
                return context.label + ": ₹" + context.raw;
            }
        }
    }
}
        }
    });
}
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
function addTransaction() {
    const description = document.getElementById("description").value;
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (description.trim() === "" || amount <= 0) {
        alert("Please enter valid details!");
        return;
    }

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date: date || new Date().toISOString().split("T")[0]
    };

    transactions.push(transaction);

    localStorage.setItem("transactions", JSON.stringify(transactions));

    document.getElementById("description").value = "";
    document.getElementById("amount").value = "";

    updateDashboard();
}

function updateDashboard() {
    let income = 0;
    let expense = 0;
let monthlyIncome = 0;
let monthlyExpense = 0;

const currentMonth = new Date().getMonth();
const currentYear = new Date().getFullYear();
    const list = document.getElementById("transactionList");
    list.innerHTML = "";

    transactions.forEach(transaction => {
        const transactionDate = new Date(transaction.date);

if (
    transactionDate.getMonth() === currentMonth &&
    transactionDate.getFullYear() === currentYear
) {
    if (transaction.type === "income") {
        monthlyIncome += transaction.amount;
    } else {
        monthlyExpense += transaction.amount;
    }
}
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }

        const li = document.createElement("li");

        li.innerHTML = `
            ${transaction.description}
            - ₹${transaction.amount}
            (${transaction.type})
            - ${transaction.category || "Other"}
            - Date: ${transaction.date || "Not available"}
            <button onclick="deleteTransaction(${transaction.id})">Delete</button>
<button onclick="editTransaction(${transaction.id})">Edit</button>
        `;

        list.appendChild(li);
    });

    document.getElementById("income").innerText = "₹" + income;
    document.getElementById("expense").innerText = "₹" + expense;
    document.getElementById("balance").innerText = "₹" + (income - expense);
    document.getElementById("monthlyIncome").innerText = "₹" + monthlyIncome;
document.getElementById("monthlyExpense").innerText = "₹" + monthlyExpense;
document.getElementById("monthlyBalance").innerText = "₹" + (monthlyIncome - monthlyExpense);
updateExpenseChart();
}

function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) {
    return;
}
    transactions = transactions.filter(item => item.id !== id);


    localStorage.setItem("transactions", JSON.stringify(transactions));

    updateDashboard();
}

function editTransaction(id) {
    const transaction = transactions.find(item => String(item.id) === String(id));

    if (!transaction) return;

    const description = prompt("Enter new description:", transaction.description);
    if (description === null) return;

    const amount = prompt("Enter new amount:", transaction.amount);
    if (amount === null) return;

    const category = prompt("Enter category:", transaction.category);
    if (category === null) return;

    const type = prompt("Enter type (income/expense):", transaction.type);
    if (type === null) return;

    if (!description.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        alert("Please enter valid details");
        return;
    }

    if (!["income", "expense"].includes(type.trim().toLowerCase())) {
        alert("Type must be income or expense");
        return;
    }

    transaction.description = description.trim();
    transaction.amount = Number(amount);
    transaction.category = category.trim() || "Other";
    transaction.type = type.trim().toLowerCase();

    localStorage.setItem("transactions", JSON.stringify(transactions));

    updateDashboard();
}
window.addTransaction = addTransaction;
updateDashboard();
document.getElementById("searchInput").addEventListener("input", function() {
    const searchText = this.value.toLowerCase();

    document.querySelectorAll("#transactionList li").forEach(item => {
        item.style.display = item.textContent.toLowerCase().includes(searchText) ? "" : "none";
    });
});function downloadReport() {
    if (transactions.length === 0) {
        alert("No transactions available!");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(22);
    doc.text("ExpenseHub Report", 20, 20);

    doc.setFontSize(11);
    doc.text("Smart Expense Tracking", 20, 30);
    doc.text("Date: " + new Date().toLocaleDateString(), 20, 38);

    let y = 55;

    doc.setFontSize(11);
    doc.text("Description", 15, y);
    doc.text("Amount", 75, y);
    doc.text("Type", 110, y);
    doc.text("Category", 140, y);
    doc.text("Date", 175, y);

    y += 10;

    transactions.forEach(item => {
        if (y > 275) {
            doc.addPage();
            y = 20;
        }

        doc.text(String(item.description).substring(0, 25), 15, y);
        doc.text("Rs. " + item.amount, 75, y);
        doc.text(item.type, 110, y);
        doc.text(item.category || "Other", 140, y);
        doc.text(item.date || "-", 175, y);

        y += 10;
    });

    doc.save("ExpenseHub-Report.pdf");
}