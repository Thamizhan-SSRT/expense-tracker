
const form = document.getElementById("expenseForm");
const list = document.getElementById("expenseList");

async function loadExpenses() {
    try {
        const response = await fetch("/api/expenses");
        if (!response.ok) throw new Error("Loading failed");

        const expenses = await response.json();

        list.innerHTML = "";
        let total = 0;

        expenses.forEach(expense => {
            total += Number(expense.amount);

            const item = document.createElement("div");
            item.className = "expense-item";

            const details = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = expense.title;

            const category = document.createElement("span");
            category.textContent = expense.category;

            const amount = document.createElement("p");
            amount.textContent =
                "₹" + Number(expense.amount).toFixed(2);

            details.append(name, category, amount);

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            deleteBtn.onclick = async () => {
                if (!confirm("Delete this expense?")) return;

                const result = await fetch(
                    "/api/expenses/" + expense.id,
                    { method: "DELETE" }
                );

                if (result.ok) {
                    loadExpenses();
                }
            };

            item.append(details, deleteBtn);
            list.appendChild(item);
        });

        document.getElementById("total").textContent =
            "₹" + total.toFixed(2);

    } catch (error) {
        list.textContent = "Unable to load expenses.";
        console.error(error);
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const expense = {
        title: document.getElementById("title").value.trim(),
        amount: Number(document.getElementById("amount").value),
        category: document.getElementById("category").value
    };

    if (!expense.title || expense.amount <= 0) {
        alert("Enter valid expense details");
        return;
    }

    try {
        const response = await fetch("/api/expenses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(expense)
        });

        if (!response.ok) {
            alert("Expense could not be saved");
            return;
        }

        form.reset();

        await loadExpenses();

    } catch (error) {
        alert("Server connection failed");
    }
});

loadExpenses();
