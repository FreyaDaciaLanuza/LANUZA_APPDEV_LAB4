window.addEventListener("DOMContentLoaded", () => 
{
    /*========== DATA ==========*/
    const books = 
    [
        { title: "The Great Gatsby", author: "F. Scott Fitzgerald", publishDate: "1925-04-10" },
        { title: "To Kill a Mockingbird", author: "Harper Lee", publishDate: "1960-07-11" },
        { title: "1984", author: "George Orwell", publishDate: "1949-06-08" },
        { title: "Pride and Prejudice", author: "Jane Austen", publishDate: "1813-01-28" },
        { title: "Moby-Dick", author: "Herman Melville", publishDate: "1851-10-18" },
        { title: "The Catcher in the Rye", author: "J.D. Salinger", publishDate: "1951-07-16" },
        { title: "Brave New World", author: "Aldous Huxley", publishDate: "1932-08-30" },
        { title: "The Hobbit", author: "J.R.R. Tolkien", publishDate: "1937-09-21" },
        { title: "Fahrenheit 451", author: "Ray Bradbury", publishDate: "1953-10-19" },
        { title: "Lettered Love", author: "Whiskered Words", publishDate: "2025-08-17" },
        { title: "Mischievous Meetings", author: "Whiskered Words", publishDate: "2024-10-15" }
    ];

    const borrowRecords = 
    [
        {
            borrower: "John Doe",
            borrowDate: "2025-09-15",
            dueDate: "2025-09-29",
            books: 
            [
                { title: "The Great Gatsby", author: "F. Scott Fitzgerald", publishDate: "1925-04-10" },
                {title: "Lettered Love", author: "Whiskered Words", publishDate: "2025-08-17" }
            ]
        },
        {
            borrower: "Sarah Smith",
            borrowDate: "2025-10-01",
            dueDate: "2025-10-08",
            books: [{ title: "To Kill a Mockingbird", author: "Harper Lee", publishDate: "1960-07-11" }]
        },
        { 
            borrower: "Mike Johnson",
            borrowDate: "2025-10-05",
            dueDate: "2025-10-19",
            books: [{ title: "1984", author: "George Orwell", publishDate: "1949-06-08" }]
        },
        {
            borrower: "Emily Brown",
            borrowDate: "2025-09-20",
            dueDate: "2025-10-04",
            books: [{ title: "Brave New World", author: "Aldous Huxley", publishDate: "1932-08-30" }]
        },
        {
            borrower: "David Wilson",
            borrowDate: "2025-10-08",
            dueDate: "2025-10-22",
            books: [{ title: "Fahrenheit 451", author: "Ray Bradbury", publishDate: "1953-10-19" }]
        }
    ];

    let record = [];
    let currentView = "table";
    const DEBOUNCE_MS = 150;
    let debounceTimer = null;

    /*========== HELPERS ==========*/
    const debounce = (fn, delay) => (...args) => 
    {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => fn(...args), delay);
    };

    function loadRecords() 
    {
        const borrowed = borrowRecords.flatMap(b =>
            b.books.map(book => 
            ({
                title: book.title,
                author: book.author,
                publishDate: book.publishDate,
                borrower: b.borrower,
                borrowDate: b.borrowDate,
                dueDate: b.dueDate,
                overdue: new Date(b.dueDate) < new Date(),
                available: false,
                isBorrowed: true
            }))
        );

        record = books.map(book => 
        {
            // Find the most recent borrow record for this book
            const matches = borrowed.filter(b => b.title === book.title);
            // Sort by borrowDate descending, but prioritize overdue records if multiple
            matches.sort((a, b) => 
            {
                if (a.overdue && !b.overdue) return -1;
                if (!a.overdue && b.overdue) return 1;
                return new Date(b.borrowDate) - new Date(a.borrowDate);
            });

            const match = matches[0]; // Get the most relevant (latest) status
            
            if (match) return match;
            
            return {
                title: book.title,
                author: book.author,
                publishDate: book.publishDate,
                borrower: "-",
                borrowDate: "-",
                dueDate: "-",
                overdue: false,
                available: true,
                isBorrowed: false
            };
        });
    }

    /*========== DISPLAY ==========*/
    function displayRecords(records) 
    {
        const listDiv = document.getElementById("list");
        if (!records.length) 
        {
            listDiv.innerHTML = '<p class="no-records">No books found.</p>';
            document.getElementById("summary").innerHTML = "";
            return;
        }

        if (currentView === "table") 
        {
            const rows = records.map((r, idx) => `
                <tr class="${r.overdue ? 'overdue-row' : ''}">
                    <td class="col-tit">${r.title}</td>
                    <td class="col-aut">${r.author}</td>
                    <td class="col-pub">${r.publishDate}</td>
                    <td class="col-brn">${r.borrower}</td>
                    <td class="col-brd">${r.borrowDate}</td>
                    <td class="col-due">${r.dueDate}</td>
                    <td class="col-avb">${r.available ? "Available" : r.overdue ? "⚠️ Overdue" : "Borrowed"}</td>
                </tr>`
            ).join("");

            listDiv.innerHTML = `
                <table>
                    <tr>
                        <th class="col-tit">Title</th>
                        <th class="col-aut">Author</th>
                        <th class="col-pub">Date Published</th>
                        <th class="col-brn">Borrower</th>
                        <th class="col-brd">Borrow Date</th>
                        <th class="col-due">Due Date</th>
                        <th class="col-avb">Status</th>
                    </tr>
                    ${rows}
                </table>`;
        } 
        else 
        {
            const cards = records.map
            ((r, idx) => `
                <div class="library-card ${r.available ? "available" : r.overdue ? "overdue" : "borrowed"}">
                    <div class="card-header">
                        <h3 class="card-title">${r.title}</h3>
                        <p class="card-author">by ${r.author}</p>
                    </div>
                    <div class="card-body">
                        <p><strong>Published:</strong> ${r.publishDate}</p>
                        <p><strong>Status:</strong> ${r.available ? "✅ Available" : r.overdue ? "⚠️ Overdue" : "📕 Borrowed"}</p>
                        <p><strong>Borrower:</strong> ${r.borrower}</p>
                        <p><strong>Borrowed:</strong> ${r.borrowDate}</p>
                        <p><strong>Due:</strong> ${r.dueDate}</p>
                    </div>
                </div>`
            ).join("");
            listDiv.innerHTML = `<div class="card-grid">${cards}</div>`;
        }

        const total = records.length;
        const borrowed = records.filter(r => !r.available).length;
        const available = records.filter(r => r.available).length;
        const overdue = records.filter(r => r.overdue).length;
        document.getElementById("summary").innerHTML = `
            <span class="summ">SUMMARY</span>
            <div class="summary-items">
                <span class="summary-item">
                    Total Books: <span class="data">${total}</span> <span class="partition">|</span> 
                    Borrowed: <span class="data">${borrowed}</span> <span class="partition">|</span> 
                    Available: <span class="data">${available}</span> <span class="partition">|</span> 
                    Overdue: <span class="data">${overdue}</span>
                </span>
            </div>`;
    }

    /*========== SEARCH & FILTER ==========*/
    function getFilteredRecords() 
    {
        let filtered = [...record];
        const q = document.getElementById("search").value.trim().toLowerCase();

        if (q) 
        {
            filtered = filtered.filter
            (r =>
                r.title.toLowerCase().includes(q) ||
                r.author.toLowerCase().includes(q) ||
                r.borrower.toLowerCase().includes(q)
            );
        }

        const filterOpt = document.getElementById("filterOptions").value;
        if (filterOpt === "publishDateOptions") 
        {
            const val = document.getElementById("publishDateOptions").value;
            if (val !== "all") 
            {
                const now = new Date();
                filtered = filtered.filter(r => 
                {
                    const pub = new Date(r.publishDate);
                    const years = (now - pub) / (1000 * 60 * 60 * 24 * 365);
                    if (val === "within50Years") return years < 50;
                    if (val === "50-100Years") return years >= 50 && years < 100;
                    if (val === "100-150Years") return years >= 100 && years < 150;
                    if (val === "150-200Years") return years >= 150 && years < 200;
                    if (val === "200+Years") return years >= 200;
                });
            }
        } 
        else if (filterOpt === "dueDateOptions") 
        {
            const val = document.getElementById("dueDateOptions").value;
            const today = new Date();
            if (val === "overdue") 
            {
                filtered = filtered.filter(r => r.overdue);
            } 
            else if (val === "withinWeek") 
            {
                const week = new Date(today);
                week.setDate(today.getDate() + 7);
                filtered = filtered.filter(r => r.dueDate !== "-" && new Date(r.dueDate) > today && new Date(r.dueDate) <= week);
            } 
            else if (val === "withinMonth") 
            {
                const month = new Date(today);
                month.setMonth(today.getMonth() + 1);
                filtered = filtered.filter(r => r.dueDate !== "-" && new Date(r.dueDate) > today && new Date(r.dueDate) <= month);
            }
        } 
        else if (filterOpt === "borrowerNameOptions") 
        {
            const val = document.getElementById("borrowerNameOptions").value;
            if (val !== "all") 
            {
                filtered = filtered.filter(r => 
                {
                    if (r.borrower === "-") return false;
                    const f = r.borrower[0].toUpperCase();
                    if (val === "A-F") return f >= "A" && f <= "F";
                    if (val === "G-L") return f >= "G" && f <= "L";
                    if (val === "M-R") return f >= "M" && f <= "R";
                    if (val === "S-Z") return f >= "S" && f <= "Z";
                });
            }
        }

        return filtered;
    }

    function updateDisplay() 
    {
        let filtered = getFilteredRecords();
        const sortVal = document.getElementById("sortOptions").value;
        const desc = document.getElementById("sortDirToggle").dataset.desc === "true";

        const keyMap = { bookTitle: "title", borrowDate: "borrowDate" };
        const key = keyMap[sortVal];

        if (key) 
        {
            filtered.sort((a, b) => 
            {
                let A = a[key] || "";
                let B = b[key] || "";
                if (key === "borrowDate") 
                {
                    // Treat "-" (not borrowed) records as the oldest for consistent sorting
                    if (A === "-" && B === "-") return 0;
                    if (A === "-") return desc ? -1 : 1; // Not borrowed books at bottom (or top if desc)
                    if (B === "-") return desc ? 1 : -1;
                    
                    A = new Date(A);
                    B = new Date(B);
                    return desc ? B - A : A - B;
                }
                return desc ? B.localeCompare(A) : A.localeCompare(B);
            });
        }

        displayRecords(filtered);
    }

    /*========== FILTER DROPDOWN BEHAVIOR ==========*/
    const filterOptions = document.getElementById("filterOptions");
    const dropdownMap = 
    {
        nullOption: document.getElementById("nullOption"),
        publishDateOptions: document.getElementById("publishDateOptions"),
        dueDateOptions: document.getElementById("dueDateOptions"),
        borrowerNameOptions: document.getElementById("borrowerNameOptions")
    };

    function showRelevantDropdown() 
    {
        Object.values(dropdownMap).forEach(sel => sel.classList.add("hidden"));
        const active = dropdownMap[filterOptions.value];
        if (active) active.classList.remove("hidden");
    }

    filterOptions.addEventListener("change", () => 
    {
        showRelevantDropdown();
        const nullOpt = filterOptions.querySelector('option[value="nullOption"]');
        if (filterOptions.value !== "nullOption" && nullOpt) nullOpt.remove();
    });

    document.getElementById("filterBttn").addEventListener("click", updateDisplay);

    /*========== SORT ==========*/
    const sortOptions = document.getElementById("sortOptions");
    sortOptions.addEventListener("change", () => 
    {
        const nullOpt = sortOptions.querySelector('option[value="nullOption"]');
        if (sortOptions.value !== "nullOption" && nullOpt) nullOpt.remove();
    });

    document.getElementById("sortBttn").addEventListener("click", updateDisplay);

    const sortDirToggle = document.getElementById("sortDirToggle");
    sortDirToggle.addEventListener("click", () => 
    {
        const isDesc = sortDirToggle.dataset.desc === "true";
        sortDirToggle.dataset.desc = !isDesc;
        sortDirToggle.textContent = !isDesc ? "▼" : "▲";
        updateDisplay();
    });

    /*========== VIEW TOGGLE ==========*/
    const viewToggle = document.createElement("button");
    viewToggle.id = "viewToggleBttn";
    viewToggle.textContent = "Switch to Card View";
    document.getElementById("reset").appendChild(viewToggle);

    viewToggle.addEventListener("click", () => 
    {
        currentView = currentView === "table" ? "card" : "table";
        viewToggle.textContent = currentView === "table" ? "Switch to Card View" : "Switch to Table View";
        updateDisplay();

        function refreshDeleteMode() 
        {
            if (deleteMode) 
            {
                removeDeleteClickHandlers();
                attachDeleteClickHandlers();
                
                selectedRecordsForDeletion.forEach(id => 
                {
                    const element = document.querySelector(`[data-record-id="${id}"]`);
                    if (element) element.classList.add('delete-selected');
                });

                updateSelectedCount();
            }
        }

        refreshDeleteMode() 

        if (typeof window.refreshEditHandlers === 'function') 
        {
            window.refreshEditHandlers();
        }
    });

    /*========== SEARCH ==========*/
    const searchBox = document.getElementById("search");
    searchBox.addEventListener("input", debounce(updateDisplay, DEBOUNCE_MS));
    document.getElementById("searchBttn").addEventListener("click", updateDisplay);

    /*========== RESET ==========*/
    document.getElementById("resetBttn").addEventListener("click", () => 
        {
        searchBox.value = "";
        
        if (!filterOptions.querySelector('option[value="nullOption"]')) 
        {
            const nullOpt = document.createElement("option");
            nullOpt.value = "nullOption";
            nullOpt.textContent = "Select from Dropdown";
            filterOptions.insertBefore(nullOpt, filterOptions.firstChild);
        }
        filterOptions.value = "nullOption";
        
        document.getElementById("publishDateOptions").value = "all";
        document.getElementById("dueDateOptions").value = "all";
        document.getElementById("borrowerNameOptions").value = "all";
        
        if (!sortOptions.querySelector('option[value="nullOption"]')) 
        {
            const nullOpt = document.createElement("option");
            nullOpt.value = "nullOption";
            nullOpt.textContent = "Select from Dropdown";
            sortOptions.insertBefore(nullOpt, sortOptions.firstChild);
        }
        sortOptions.value = "nullOption";
        
        sortDirToggle.dataset.desc = "false";
        sortDirToggle.textContent = "▲";
        
        showRelevantDropdown();
        updateDisplay();
    });

    /*========== TOGGLE FORMS ==========*/
    const bookForm = document.getElementById("BookForm");
    const borrowForm = document.getElementById("BorrowForm");
    const toggleModeButtons = document.querySelectorAll("#toggleModeBttn");
    let currentMode = "book";

    toggleModeButtons.forEach(btn => 
    {
        btn.addEventListener("click", e => 
        {
            e.preventDefault();
            if (currentMode === "book") 
            {
                currentMode = "borrow";
                bookForm.classList.add("hidden");
                borrowForm.classList.remove("hidden");
            } 
            else 
            {
                currentMode = "book";
                bookForm.classList.remove("hidden");
                borrowForm.classList.add("hidden");
            }
        });
    });

    /*========== ADD BOOK ==========*/
    bookForm.addEventListener("submit", e => 
    {
        e.preventDefault();
        const title = document.getElementById("bookTitle").value.trim();
        const author = document.getElementById("bookAuthor").value.trim();
        const publishDate = document.getElementById("publishDate").value;
        
        if (!title || !author || !publishDate) 
        {
            alert("Please fill all fields.");
            return;
        }

        books.push({ title, author, publishDate });
        alert(`Book "${title}" added successfully!`);
        bookForm.reset();
        loadRecords();
        updateDisplay();
    });

    /*========== BORROW FORM ==========*/
    const borrowSearch = document.getElementById("bookSearch");
    const borrowResults = document.getElementById("bookSearchResults");
    const selectedList = document.getElementById("selectedBooksList");
    let selectedBooks = [];

    function renderSelectedBooks() 
    {
        selectedList.innerHTML = selectedBooks
            .map((b, i) => `<div>${b.title} <button class="remove-book" data-i="${i}">×</button></div>`)
            .join("");
        selectedList.querySelectorAll(".remove-book").forEach
        (btn =>
            btn.addEventListener("click", () => 
            {
                selectedBooks.splice(btn.dataset.i, 1);
                renderSelectedBooks();
            })
        );
    }

    borrowSearch.addEventListener("input", () => 
    {
        const q = borrowSearch.value.toLowerCase();
        // Check availability against the current 'record' list (which is always up-to-date)
        const available = record.filter(r => r.available && r.title.toLowerCase().includes(q));
        borrowResults.innerHTML = "";
        
        if (!available.length || borrowSearch.value.length < 2) // Hide if no match or short query
        {
            borrowResults.classList.add("hidden");
            return;
        }
        
        available.forEach(b => 
        {
            const item = document.createElement("div");
            item.className = "suggestion-item";
            item.innerHTML = `<span class="suggestion-left">${b.title}</span><span class="suggestion-right">${b.author}</span>`;
            item.addEventListener("click", () => 
            {
                // Check if book is already selected
                if (selectedBooks.some(s => s.title === b.title)) 
                {
                    alert(`"${b.title}" is already selected.`);
                    return;
                }

                if (selectedBooks.length >= 5) 
                {
                    alert("Max 5 books allowed.");
                    return;
                }
                
                // Add the book (with essential book details)
                selectedBooks.push({
                    title: b.title,
                    author: b.author,
                    publishDate: b.publishDate
                });
                renderSelectedBooks();
                borrowSearch.value = "";
                borrowResults.classList.add("hidden");
            });
            borrowResults.appendChild(item);
        });
        borrowResults.classList.remove("hidden");
    });

    borrowForm.addEventListener("submit", e => 
    {
        e.preventDefault();
        const borrower = document.getElementById("borrowerName").value.trim();
        const borrowDate = document.getElementById("borrowDate").value;
        const dueDate = document.getElementById("dueDate").value;

        if (!borrower || !borrowDate || !dueDate) 
        {
            alert("Please fill all fields.");
            return;
        }
        if (!selectedBooks.length) 
        {
            alert("Select at least one book.");
            return;
        }

        borrowRecords.push
        ({
            borrower,
            borrowDate,
            dueDate,
            books: selectedBooks // selectedBooks already contains title, author, publishDate
        });

        alert(`${borrower} borrowed ${selectedBooks.length} book(s).`);
        selectedBooks = [];
        renderSelectedBooks();
        borrowForm.reset();
        loadRecords();
        updateDisplay();
    });

    /*========== DELETE ==========*/
    let deleteMode = false;
    let selectedRecordsForDeletion = new Set();

    function initializeDeleteButton() 
    {
        // Add event listeners to existing HTML buttons
        document.getElementById('deleteModeBtn').addEventListener('click', enterDeleteMode);
        document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
        document.getElementById('cancelDeleteBtn').addEventListener('click', exitDeleteMode);
    }

    // Show instruction popup
    function showDeleteInstructionPopup() 
    {
        const popup = document.createElement('div');
        popup.id = 'deleteInstructionPopup';
        popup.className = 'delete-popup-overlay';
        popup.innerHTML = `
            <div class="delete-popup-content">
                <div class="popup-icon">🗑️</div>
                <h3>Delete Mode Activated</h3>
                <p>Click on the records you want to delete.</p>
                <ul class="instruction-list">
                    <li>Selected items will be highlighted in red</li>
                    <li>Click again to deselect</li>
                    <li>Click "Delete Selected" when ready</li>
                    <li>Click "Cancel" to exit without deleting</li>
                </ul>
                <button id="popupGotItBtn" class="popup-button">Got It!</button>
            </div>
        `;
        
        document.body.appendChild(popup);
        
        // Animate in
        setTimeout(() => popup.classList.add('show'), 10);
        
        document.getElementById('popupGotItBtn').addEventListener('click', () => 
        {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
        });
    }

    // Custom confirmation popup
    function showConfirmDeletePopup(message, onConfirm, onCancel) 
    {
        const popup = document.createElement('div');
        popup.id = 'confirmDeletePopup';
        popup.className = 'delete-popup-overlay';
        popup.innerHTML = `
            <div class="delete-popup-content">
                <div class="popup-icon">⚠️</div>
                <h3>Confirm Deletion</h3>
                <p>${message}</p>
                <div class="popup-buttons">
                    <button id="confirmYesBtn" class="popup-button confirm">Delete</button>
                    <button id="confirmNoBtn" class="popup-button cancel">Cancel</button>
                </div>
            </div>
        `;

        document.body.appendChild(popup);
        setTimeout(() => popup.classList.add('show'), 10);

        // Button actions
        document.getElementById('confirmYesBtn').addEventListener('click', () => 
        {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
            onConfirm();
        });
        document.getElementById('confirmNoBtn').addEventListener('click', () => 
        {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
            if (onCancel) onCancel();
        });
    }

    // Enter delete mode
    function enterDeleteMode() 
    {
        deleteMode = true;
        selectedRecordsForDeletion.clear();
        
        // Update UI
        document.getElementById('deleteModeBtn').classList.add('hidden');
        document.getElementById('deleteActions').classList.remove('hidden');
        document.body.classList.add('delete-mode-active');
        
        // Show instruction popup
        showDeleteInstructionPopup();
        
        // Add click handlers to all records
        attachDeleteClickHandlers();
        
        updateSelectedCount();
    }

    // Exit delete mode
    function exitDeleteMode() 
    {
        deleteMode = false;
        selectedRecordsForDeletion.clear();
        
        // Update UI
        document.getElementById('deleteModeBtn').classList.remove('hidden');
        document.getElementById('deleteActions').classList.add('hidden');
        document.body.classList.remove('delete-mode-active');
        
        // Remove selection styling
        document.querySelectorAll('.delete-selected').forEach(el => 
        {
            el.classList.remove('delete-selected');
        });
        
        // Remove click handlers
        removeDeleteClickHandlers();
    }

    // Attach click handlers to records
    function attachDeleteClickHandlers() 
    {
        const listContainer = document.getElementById('list');
        
        // For card view
        const cards = listContainer.querySelectorAll('.library-card');
        cards.forEach((card, idx) => 
        {
            card.dataset.recordId = idx; // Add unique ID
            card.addEventListener('click', handleRecordClick);
            card.style.cursor = 'pointer';
        });
        
        // For table view - skip header row
        const rows = listContainer.querySelectorAll('table tr');
        rows.forEach((row, idx) => 
        {
            if (idx === 0) return; // Skip header
            row.dataset.recordId = idx - 1; // Subtract 1 for header
            row.addEventListener('click', handleRecordClick);
            row.style.cursor = 'pointer';
        });
    }

    function refreshDeleteMode() 
    {
        if (deleteMode) 
        {
            removeDeleteClickHandlers(); // remove old ones
            attachDeleteClickHandlers(); // attach to new view elements
            updateSelectedCount();
        }
    }

    // Remove click handlers
    function removeDeleteClickHandlers() {
        const listContainer = document.getElementById('list');
        
        const cards = listContainer.querySelectorAll('.library-card');
        cards.forEach(card => 
        {
            card.removeEventListener('click', handleRecordClick);
            card.style.cursor = '';
        });
        
        const rows = listContainer.querySelectorAll('table tr');
        rows.forEach((row, idx) => 
        {
            if (idx === 0) return; // Skip header
            row.removeEventListener('click', handleRecordClick);
            row.style.cursor = '';
        });
    }

    // Handle record click in delete mode
    function handleRecordClick(e) 
    {
        if (!deleteMode) return;
        
        const element = e.currentTarget;
        const recordId = element.dataset.recordId; // You'll need to add this data attribute to your records
        
        if (selectedRecordsForDeletion.has(recordId)) 
        {
            selectedRecordsForDeletion.delete(recordId);
            element.classList.remove('delete-selected');
        } 
        else 
        {
            selectedRecordsForDeletion.add(recordId);
            element.classList.add('delete-selected');
        }
        
        updateSelectedCount();
    }

    // Update selected count display
    function updateSelectedCount() {
        const count = selectedRecordsForDeletion.size;
        document.getElementById('selectedCount').textContent = 
            `${count} selected`;
    }

    // Confirm delete
    function confirmDelete() 
    {
        if (selectedRecordsForDeletion.size === 0) 
        {
            alert('No records selected');
            return;
        }

        const confirmMessage = `Are you sure you want to delete ${selectedRecordsForDeletion.size} record(s)? This cannot be undone.`;

        showConfirmDeletePopup
        (
            confirmMessage,
            () => 
            {
                const filtered = getFilteredRecords();
                // Get the records to delete from the *filtered* list, then iterate backwards
                const recordsToDelete = Array.from(selectedRecordsForDeletion)
                    .map(id => filtered[parseInt(id)])
                    .filter(r => r); // Filter out any potentially invalid records

                recordsToDelete.forEach(recordToDelete => 
                {
                    // 1. Remove the book from the main 'books' array
                    // This permanently removes the book from the entire system.
                    const bookIndex = books.findIndex
                    (
                        b =>
                            b.title === recordToDelete.title &&
                            b.author === recordToDelete.author &&
                            b.publishDate === recordToDelete.publishDate
                    );
                    if (bookIndex !== -1) books.splice(bookIndex, 1);

                    // 2. Remove the corresponding entry from 'borrowRecords' if it was borrowed
                    if (!recordToDelete.available) 
                    {
                        const borrowIndex = borrowRecords.findIndex
                        (
                            br =>
                                br.borrower === recordToDelete.borrower &&
                                br.borrowDate === recordToDelete.borrowDate &&
                                br.dueDate === recordToDelete.dueDate // Use all fields for a unique match
                        );
                        
                        if (borrowIndex !== -1) 
                        {
                            const borrowRecord = borrowRecords[borrowIndex];
                            
                            // Find the index of the specific book in the borrow record's books list
                            const bookInBorrowIndex = borrowRecord.books.findIndex(b => 
                                b.title === recordToDelete.title && b.author === recordToDelete.author
                            );
                            
                            if (bookInBorrowIndex !== -1) 
                            {
                                // Remove the specific book from the borrow record's books list
                                borrowRecord.books.splice(bookInBorrowIndex, 1);
                                
                                // If the borrow record is now empty, remove the whole record
                                if (borrowRecord.books.length === 0) 
                                {
                                    borrowRecords.splice(borrowIndex, 1);
                                }
                            }
                        }
                    }
                });

                const deletedCount = selectedRecordsForDeletion.size;
                loadRecords();
                updateDisplay();
                exitDeleteMode();
                showSuccessMessage(`Successfully deleted ${deletedCount} record(s)`);
            },
            () => 
            {
                // ❌ User canceled
                console.log('Delete cancelled');
            }
        );
    }

    // Show success message
    function showSuccessMessage(message) {
        const successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.textContent = message;
        document.body.appendChild(successMsg);
        
        setTimeout(() => successMsg.classList.add('show'), 10);
        setTimeout(() => {
            successMsg.classList.remove('show');
            setTimeout(() => successMsg.remove(), 300);
        }, 3000);
    }

    /*========== EDIT MODE ==========*/
    let editMode = false;
    let selectedRecordForEdit = null;

    function initializeEditButton() 
    {
        console.log('Initializing edit button...');
        
        const editBtn = document.getElementById('editModeBtn');
        const cancelBtn = document.getElementById('cancelEditModeBtn');
        
        if (!editBtn) 
        {
            console.error('Edit button not found!');
            return;
        }
        
        if (!cancelBtn) 
        {
            console.error('Cancel button not found!');
            return;
        }
        
        editBtn.addEventListener('click', () => 
        {
            console.log('Edit button clicked!');
            enterEditMode();
        });
        
        cancelBtn.addEventListener('click', () => 
        {
            console.log('Cancel button clicked!');
            exitEditMode();
        });
        
        console.log('Edit button initialized successfully!');
    }

    function showEditInstructionPopup() 
    {
        const popup = document.createElement('div');
        popup.id = 'editInstructionPopup';
        popup.className = 'edit-popup-overlay';
        popup.innerHTML = `
            <div class="edit-popup-content">
                <div class="popup-icon">✏️</div>
                <h3>Edit Mode Activated</h3>
                <p>Click on a record you want to edit.</p>
                <ul class="instruction-list">
                    <li>Only one record can be edited at a time</li>
                    <li>Selected item will be highlighted in blue</li>
                    <li>Click "Cancel" to exit without editing</li>
                </ul>
                <button id="editPopupGotItBtn" class="popup-button confirm">Got It!</button>
            </div>
        `;
        
        document.body.appendChild(popup);
        setTimeout(() => popup.classList.add('show'), 10);
        
        document.getElementById('editPopupGotItBtn').addEventListener('click', () => 
        {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
        });
    }

    function showEditFormPopup(recordData, recordIndex) 
    {
        console.log('Showing edit form for record:', recordIndex, recordData);
        
        const popup = document.createElement('div');
        popup.id = 'editFormPopup';
        popup.className = 'edit-popup-overlay';
        
        const escapeHtml = (text) => 
        {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };
        
        const borrowerValue = recordData.borrower === "-" ? "" : recordData.borrower;
        const borrowDateValue = recordData.borrowDate === "-" ? "" : recordData.borrowDate;
        const dueDateValue = recordData.dueDate === "-" ? "" : recordData.dueDate;
        
        popup.innerHTML = `
            <div class="edit-popup-content edit-form">
                <div class="popup-icon">✏️</div>
                <h3>Edit Record</h3>
                <form id="editRecordForm">
                    <div class="form-group">
                        <label for="editBookTitle">Book Title:</label>
                        <input type="text" id="editBookTitle" value="${escapeHtml(recordData.title || '')}" required>
                    </div>
                    <div class="form-group">
                        <label for="editBookAuthor">Book Author:</label>
                        <input type="text" id="editBookAuthor" value="${escapeHtml(recordData.author || '')}" required>
                    </div>
                    <div class="form-group">
                        <label for="editPublishDate">Date Published:</label>
                        <input type="date" id="editPublishDate" value="${recordData.publishDate || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="editBorrowerName">Borrower Name:</label>
                        <input type="text" id="editBorrowerName" value="${escapeHtml(borrowerValue)}" placeholder="Leave empty if not borrowed">
                    </div>
                    <div class="form-group">
                        <label for="editBorrowDate">Date Borrowed:</label>
                        <input type="date" id="editBorrowDate" value="${borrowDateValue}">
                    </div>
                    <div class="form-group">
                        <label for="editDueDate">Due Date:</label>
                        <input type="date" id="editDueDate" value="${dueDateValue}">
                    </div>
                    <div class="popup-buttons">
                        <button type="submit" id="saveEditBtn" class="popup-button confirm">Save Changes</button>
                        <button type="button" id="cancelEditBtn" class="popup-button cancel">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(popup);
        setTimeout(() => popup.classList.add('show'), 10);
        
        document.getElementById('editRecordForm').addEventListener('submit', (e) => 
        {
            e.preventDefault();
            console.log('Form submitted, saving changes...');
            
            // Get the filtered records currently displayed
            const filtered = getFilteredRecords();
            
            if (!filtered || !filtered[recordIndex]) 
            {
                console.error('Records array not found or index invalid');
                alert('Error: Could not save record. Record not found.');
                return;
            }
            
            const oldRecord = filtered[recordIndex];
            
            // Get new values from form
            const newTitle = document.getElementById('editBookTitle').value.trim();
            const newAuthor = document.getElementById('editBookAuthor').value.trim();
            const newPublishDate = document.getElementById('editPublishDate').value;
            const newBorrower = document.getElementById('editBorrowerName').value.trim() || "-";
            const newBorrowDate = document.getElementById('editBorrowDate').value || "-";
            const newDueDate = document.getElementById('editDueDate').value || "-";
            
            // 1. Update in books array (always done)
            const bookIndex = books.findIndex(b => 
                b.title === oldRecord.title && 
                b.author === oldRecord.author &&
                b.publishDate === oldRecord.publishDate
            );
            
            if (bookIndex !== -1) 
            {
                books[bookIndex] = 
                {
                    title: newTitle,
                    author: newAuthor,
                    publishDate: newPublishDate
                };
                console.log('Updated book:', books[bookIndex]);
            }
            
            // 2. Update/Create/Delete in borrowRecords array
            
            // Find the index of the relevant borrow record
            const borrowIndex = borrowRecords.findIndex(br =>
                br.borrower === oldRecord.borrower &&
                br.borrowDate === oldRecord.borrowDate &&
                br.books.some(b => b.title === oldRecord.title && b.author === oldRecord.author)
            );
            
            const isCurrentlyBorrowed = oldRecord.borrower !== "-";
            const isNowBorrowed = newBorrower !== "-";
            
            if (isCurrentlyBorrowed) 
            {
                if (isNowBorrowed) 
                {
                    // Case 1: Was borrowed, still borrowed (update status or borrower)
                    if (borrowIndex !== -1) 
                    {
                        // Update the borrow record's main details
                        borrowRecords[borrowIndex].borrower = newBorrower;
                        borrowRecords[borrowIndex].borrowDate = newBorrowDate;
                        borrowRecords[borrowIndex].dueDate = newDueDate;
                        
                        // Update the book's info within the borrow record
                        const bookInBorrowIndex = borrowRecords[borrowIndex].books.findIndex(b =>
                            b.title === oldRecord.title && b.author === oldRecord.author
                        );
                        
                        if (bookInBorrowIndex !== -1) 
                        {
                            borrowRecords[borrowIndex].books[bookInBorrowIndex] = 
                            {
                                title: newTitle,
                                author: newAuthor,
                                publishDate: newPublishDate
                            };
                        }
                    }
                } 
                else 
                {
                    // Case 2: Was borrowed, now returned/available (remove from borrowRecords)
                    if (borrowIndex !== -1) 
                    {
                        const borrowRecord = borrowRecords[borrowIndex];
                        const bookInBorrowIndex = borrowRecord.books.findIndex(b =>
                            b.title === oldRecord.title && b.author === oldRecord.author
                        );

                        if (bookInBorrowIndex !== -1) 
                        {
                            // Remove the specific book
                            borrowRecord.books.splice(bookInBorrowIndex, 1);
                            
                            // If the borrow record is now empty, remove the whole record
                            if (borrowRecord.books.length === 0) 
                            {
                                borrowRecords.splice(borrowIndex, 1);
                            }
                        }
                    }
                }
            } 
            else if (isNowBorrowed) 
            {
                // Case 3: Wasn't borrowed, now borrowed (create new borrow record)
                borrowRecords.push
                ({
                    borrower: newBorrower,
                    borrowDate: newBorrowDate,
                    dueDate: newDueDate,
                    books: 
                    [{
                        title: newTitle,
                        author: newAuthor,
                        publishDate: newPublishDate
                    }]
                });
                console.log('Created new borrow record');
            }
            
            console.log('Record updated successfully');
            
            alert('Record saved successfully!');
            
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
            
            // Reload and refresh the display
            loadRecords();
            updateDisplay();
            exitEditMode();
        });
        
        document.getElementById('cancelEditBtn').addEventListener('click', () => 
        {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
        });
    }

    function enterEditMode() 
    {
        console.log('Entering edit mode...');
        editMode = true;
        selectedRecordForEdit = null;
        
        const editBtn = document.getElementById('editModeBtn');
        const editActions = document.getElementById('editActions');
        
        if (editBtn) editBtn.classList.add('hidden');
        if (editActions) editActions.classList.remove('hidden');
        
        document.body.classList.add('edit-mode-active');
        
        showEditInstructionPopup();
        
        setTimeout(() => 
        {
            attachEditClickHandlers();
        }, 100);
    }

    function exitEditMode() 
    {
        console.log('Exiting edit mode...');
        editMode = false;
        selectedRecordForEdit = null;
        
        const editBtn = document.getElementById('editModeBtn');
        const editActions = document.getElementById('editActions');
        
        if (editBtn) editBtn.classList.remove('hidden');
        if (editActions) editActions.classList.add('hidden');
        
        document.body.classList.remove('edit-mode-active');
        
        document.querySelectorAll('.edit-selected').forEach(el => 
        {
            el.classList.remove('edit-selected');
        });
        
        removeEditClickHandlers();
    }

    function attachEditClickHandlers() 
    {
        console.log('Attaching edit click handlers...');
        
        const listContainer = document.getElementById('list');
        
        // Handle card view
        const cards = listContainer.querySelectorAll('.library-card');
        console.log('Found cards:', cards.length);
        cards.forEach((card, idx) => 
        {
            card.dataset.recordId = idx;
            card.addEventListener('click', handleEditRecordClick);
            card.style.cursor = 'pointer';
        });
        
        // Handle table view - skip header row
        const tableRows = listContainer.querySelectorAll('table tr');
        console.log('Found table rows:', tableRows.length);
        tableRows.forEach((row, idx) => 
        {
            if (idx === 0) return; // Skip header
            row.dataset.recordId = idx - 1;
            row.addEventListener('click', handleEditRecordClick);
            row.style.cursor = 'pointer';
        });
    }

    function removeEditClickHandlers() 
    {
        const listContainer = document.getElementById('list');
        
        const cards = listContainer.querySelectorAll('.library-card');
        cards.forEach(card => 
        {
            card.removeEventListener('click', handleEditRecordClick);
            card.style.cursor = '';
        });
        
        const tableRows = listContainer.querySelectorAll('table tr');
        tableRows.forEach((row, idx) => 
        {
            if (idx === 0) return;
            row.removeEventListener('click', handleEditRecordClick);
            row.style.cursor = '';
        });
    }

    function handleEditRecordClick(e) 
    {
        if (!editMode) return;
        
        e.stopPropagation();
        
        const element = e.currentTarget;
        const recordId = parseInt(element.dataset.recordId);
        
        console.log('Record clicked:', recordId);
        
        // Get the currently filtered records
        const filtered = getFilteredRecords();
        
        if (!filtered || !filtered[recordId]) 
        {
            console.error('Invalid record ID or records not found');
            alert('Error: Could not find record data.');
            return;
        }
        
        document.querySelectorAll('.edit-selected').forEach(el => 
        {
            el.classList.remove('edit-selected');
        });
        
        element.classList.add('edit-selected');
        selectedRecordForEdit = recordId;
        
        const recordData = filtered[recordId];
        console.log('Opening edit form for:', recordData);
        showEditFormPopup(recordData, recordId);
    }

    function refreshEditHandlers() 
    {
        if (editMode) 
        {
            removeEditClickHandlers();
            setTimeout(() => 
            {
                attachEditClickHandlers();
            }, 100);
        }
    }

    // Export functions
    window.refreshEditHandlers = refreshEditHandlers;
    window.exitEditMode = exitEditMode;
    window.enterEditMode = enterEditMode;

    /*========== INIT ==========*/
    loadRecords();
    displayRecords(record);
    initializeDeleteButton();
    initializeEditButton();
});