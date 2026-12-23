let db;

const myName = document.querySelector('#work');
const startTime = document.querySelector('#startTime');
const endTime = document.getElementById('endTime');
const day = document.getElementById('day');

const form = document.querySelector('form');
const list = document.querySelector('ul');

const boxCheck = document.getElementById('boxCheck');
const allWork = document.getElementById('allWork');

const menuDark = document.getElementById('darkligth');

const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    menuDark.textContent = '☀️ حالت روشن';
} else {
    document.body.classList.remove('light-mode');
    menuDark.textContent = '🌙 حالت تاریک';
}

menuDark.addEventListener('click', () => {

    document.body.classList.toggle('light-mode');

    if (document.body.classList.contains('light-mode')) {
        localStorage.setItem('theme', 'light');
        menuDark.textContent = '☀️ حالت روشن';
    } else {
        localStorage.setItem('theme', 'dark');
        menuDark.textContent = '🌙 حالت تاریک';
    }

});

window.onload = () => {

    const request = indexedDB.open('contacts', 2);

    request.onerror = () => {
        console.log('Database failed to open');
    };

    request.onupgradeneeded = (e) => {

        const database = e.target.result;

        if (!database.objectStoreNames.contains('contacts')) {
            database.createObjectStore('contacts', {
                keyPath: 'id',
                autoIncrement: true
            });
        }

    };

    request.onsuccess = () => {

        db = request.result;

        displayData();
        updateStats();

    };

};

const addData = (e) => {

    e.preventDefault();

    if (
        !myName.value.trim() ||
        !startTime.value.trim() ||
        !endTime.value.trim()
    ) {
        return;
    }

    const newItem = {
        work: myName.value.trim(),
        startTime: startTime.value.trim(),
        endTime: endTime.value.trim(),
        day: day.value.trim(),
        completed: false
    };

    const transaction = db.transaction(['contacts'], 'readwrite');
    const objectStore = transaction.objectStore('contacts');

    objectStore.add(newItem);

    transaction.oncomplete = () => {

        myName.value = '';
        startTime.value = '';
        endTime.value = '';

        displayData();
        updateStats();

    };

    transaction.onerror = () => {
        console.log('Error adding contact');
    };

};

const displayData = () => {

    list.innerHTML = '';

    const transaction = db.transaction(['contacts'], 'readonly');
    const objectStore = transaction.objectStore('contacts');

    objectStore.openCursor(null, 'prev').onsuccess = (e) => {

        const cursor = e.target.result;

        if (cursor) {

            const data = cursor.value;

            const listItem = document.createElement('li');

            const name = document.createElement('span');
            const start = document.createElement('span');
            const end = document.createElement('span');
            const dayText = document.createElement('span');

            const edit = document.createElement('div');
            const checkBox = document.createElement('input');
            const timeorder = document.createElement('div');

            checkBox.type = 'checkbox';

            name.textContent = data.work;
            start.textContent = data.startTime;
            end.textContent = data.endTime;
            dayText.textContent = data.day;

            name.classList.add('work-order');
            start.classList.add('starttime-order');
            end.classList.add('endtime-order');
            dayText.classList.add('day-order');
            edit.classList.add('edit');
            timeorder.classList.add('time-order');
            checkBox.classList.add('check-box');

            edit.textContent = 'ویرایش';

            checkBox.checked = data.completed === true;

            if (checkBox.checked) {
                name.style.textDecoration = 'line-through';
                name.style.color = 'rgba(68, 63, 63, 0.818)';
            }

            const line = document.createElement('span');
            line.textContent = ' - ';

            timeorder.appendChild(start);
            timeorder.appendChild(line);
            timeorder.appendChild(end);

            listItem.appendChild(name);
            listItem.appendChild(timeorder);
            listItem.appendChild(dayText);
            listItem.appendChild(checkBox);
            listItem.appendChild(edit);
            edit.innerHTML = '<img src="./image/icons8-edit-25 (1).png" alt="">'
            listItem.setAttribute('data-contact-id', data.id);

            edit.addEventListener('click', () => {

                const newName = prompt('نام جدید کار را وارد کن:', data.work);

                if (newName === null || newName.trim() === '') {
                    return;
                }

                const updateTransaction = db.transaction(
                    ['contacts'],
                    'readwrite'
                );

                const store = updateTransaction.objectStore('contacts');
                const getRequest = store.get(data.id);

                getRequest.onsuccess = () => {

                    const savedData = getRequest.result;

                    if (savedData) {
                        savedData.work = newName.trim();
                        store.put(savedData);
                    }

                };

                updateTransaction.oncomplete = () => {
                    displayData();
                };

                updateTransaction.onerror = () => {
                    console.log('Error editing task');
                };

            });

            checkBox.addEventListener('change', () => {

                const updateTransaction = db.transaction(
                    ['contacts'],
                    'readwrite'
                );

                const store = updateTransaction.objectStore('contacts');
                const getRequest = store.get(data.id);

                getRequest.onsuccess = () => {

                    const savedData = getRequest.result;

                    if (savedData) {
                        savedData.completed = checkBox.checked;
                        store.put(savedData);
                    }

                };

                if (checkBox.checked) {
                    name.style.textDecoration = 'line-through';
                    name.style.color = 'rgba(68, 63, 63, 0.818)';
                } else {
                    name.style.textDecoration = 'none';
                    name.style.color = '';
                }

                updateTransaction.oncomplete = () => {
                    updateStats();
                };

                updateTransaction.onerror = () => {
                    console.log('Error saving checkbox');
                };

            });

            const deleteButton = document.createElement('button');

            deleteButton.type = 'button';

            deleteButton.innerHTML = `
                <img
                    src="./image/icons8-trash-100.png"
                    style="filter: brightness(0) saturate(100%) invert(17%) sepia(95%) saturate(6500%) hue-rotate(355deg) brightness(100%) contrast(110%);"
                    alt="حذف"
                >
            `;

            deleteButton.classList.add('btndelte');

            listItem.appendChild(deleteButton);

            deleteButton.addEventListener('click', deleteItem);

            list.appendChild(listItem);

            cursor.continue();

        } else if (!list.firstChild) {

            const listItem = document.createElement('li');

            listItem.textContent = 'هنوز برنامه‌ای ثبت نشده است';

            list.appendChild(listItem);

        }

    };

};

const updateStats = () => {

    const transaction = db.transaction(['contacts'], 'readonly');
    const objectStore = transaction.objectStore('contacts');

    let total = 0;
    let completed = 0;

    objectStore.openCursor().onsuccess = (e) => {

        const cursor = e.target.result;

        if (cursor) {

            total++;

            if (cursor.value.completed === true) {
                completed++;
            }

            cursor.continue();

        } else {

            boxCheck.textContent = completed;
            allWork.textContent = total;

            const percentage = total === 0
                ? 0
                : Math.round((completed / total) * 100);

            document.getElementById('progressFill').style.width =
                percentage + '%';

            document.getElementById('progressText').textContent =
                percentage + '%';

        }

    };

};

const deleteItem = (e) => {

    const contactId = Number(
        e.currentTarget.closest('li').getAttribute('data-contact-id')
    );

    const transaction = db.transaction(['contacts'], 'readwrite');
    const objectStore = transaction.objectStore('contacts');

    objectStore.delete(contactId);

    transaction.oncomplete = () => {

        displayData();
        updateStats();

    };

    transaction.onerror = () => {
        console.log('Error deleting contact');
    };

};

form.addEventListener('submit', addData);