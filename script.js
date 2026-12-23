
let db;

const myName = document.querySelector('#work');
const startTime = document.querySelector('#startTime');
const endTime = document.getElementById('endTime');
const day = document.getElementById('day');

const form = document.querySelector('form');
const list = document.querySelector('ul');

const boxCheck = document.getElementById('boxCheck');
const allWork = document.getElementById('allWork');


// اتصال به دیتابیس
window.onload = () => {

    let request = indexedDB.open('contacts', 2);

    request.onerror = () => {
        console.log('Database failed to open');
    };

    request.onupgradeneeded = (e) => {

        let database = e.target.result;

        if (!database.objectStoreNames.contains('contacts')) {

            database.createObjectStore('contacts', {
                keyPath: 'id',
                autoIncrement: true
            });

        }
    };

    request.onsuccess = () => {

        db = request.result;

        console.log('Database opened successfully');

        displayData();
        updateStats();
    };
};


// اضافه کردن کار
const addData = (e) => {

    e.preventDefault();

    if (
        !myName.value.trim() ||
        !startTime.value.trim() ||
        !endTime.value.trim()
    ) {
        return;
    }

    let NewItem = {
        work: myName.value.trim(),
        startTime: startTime.value.trim(),
        endTime: endTime.value.trim(),
        day: day.value.trim(),
        completed: false
    };

    let transaction = db.transaction(['contacts'], 'readwrite');

    let objectStore = transaction.objectStore('contacts');

    objectStore.add(NewItem);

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


// نمایش کارها
const displayData = () => {

    list.innerHTML = '';

    let transaction = db.transaction(['contacts'], 'readonly');

    let objectStore = transaction.objectStore('contacts');

    objectStore.openCursor(null, 'prev').onsuccess = (e) => {

        let cursor = e.target.result;

        if (cursor) {

            let data = cursor.value;

            let listItem = document.createElement('li');

            let name = document.createElement('span');
            let start = document.createElement('span');
            let end = document.createElement('span');
            let dayText = document.createElement('span');

            let checkBox = document.createElement('input');

            checkBox.type = 'checkbox';

            let timeorder = document.createElement('div');

            name.textContent = data.work;
            start.textContent = data.startTime;
            end.textContent = data.endTime;
            dayText.textContent = data.day;

            name.classList.add('work-order');
            start.classList.add('starttime-order');
            end.classList.add('endtime-order');
            dayText.classList.add('day-order');

            timeorder.classList.add('time-order');
            checkBox.classList.add('check-box');

            // خواندن وضعیت ذخیره شده
            checkBox.checked = data.completed === true;

            // تنظیم ظاهر کار
            if (checkBox.checked) {

                name.style.textDecoration = 'line-through';
                name.style.color = 'rgba(68, 63, 63, 0.818)';

            }

            let line = document.createElement('span');

            line.textContent = ' - ';

            timeorder.appendChild(start);
            timeorder.appendChild(line);
            timeorder.appendChild(end);

            listItem.appendChild(name);
            listItem.appendChild(timeorder);
            listItem.appendChild(dayText);
            listItem.appendChild(checkBox);

            listItem.setAttribute('data-contact-id', data.id);


            // تغییر وضعیت چک‌باکس و ذخیره در دیتابیس
            checkBox.addEventListener('change', () => {

                let updateTransaction = db.transaction(
                    ['contacts'],
                    'readwrite'
                );

                let store = updateTransaction.objectStore('contacts');

                let getRequest = store.get(data.id);

                getRequest.onsuccess = () => {

                    let savedData = getRequest.result;

                    if (savedData) {

                        savedData.completed = checkBox.checked;

                        store.put(savedData);

                    }
                };

                // تغییر ظاهر کار
                if (checkBox.checked) {

                    name.style.textDecoration = 'line-through';
                    name.style.color = 'rgba(68, 63, 63, 0.818)';

                } else {

                    name.style.textDecoration = 'none';
                    name.style.color = 'white';

                }

                updateTransaction.oncomplete = () => {

                    console.log('Checkbox saved:', checkBox.checked);

                    updateStats();

                };

                updateTransaction.onerror = () => {
                    console.log('Error saving checkbox');
                };

            });


            // دکمه حذف
            let deleteButton = document.createElement('button');

            deleteButton.type = 'button';

            deleteButton.innerHTML = `
                <img src="./image/icons8-trash-100.png"     style="filter: brightness(0) saturate(100%) invert(17%) sepia(95%) saturate(6500%) hue-rotate(355deg) brightness(100%) contrast(110%);"alt="حذف">
            `;

            deleteButton.classList.add('btndelte');

            listItem.appendChild(deleteButton);

            deleteButton.addEventListener('click', deleteItem);

            list.appendChild(listItem);

            cursor.continue();

        } else if (!list.firstChild) {

            let listItem = document.createElement('li');

            listItem.textContent = 'هنوز برنامه‌ای ثبت نشده است';

            list.appendChild(listItem);

        }
    };
};


// محاسبه آمار
const updateStats = () => {

    let transaction = db.transaction(['contacts'], 'readonly');

    let objectStore = transaction.objectStore('contacts');

    let total = 0;
    let completed = 0;

    objectStore.openCursor().onsuccess = (e) => {

        let cursor = e.target.result;

        if (cursor) {

            total++;

            if (cursor.value.completed === true) {
                completed++;
            }

            cursor.continue();

        } else {

            boxCheck.textContent = completed;
            allWork.textContent = total;
            boxCheck.textContent = completed;
allWork.textContent = total;

let percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

document.getElementById('progressFill').style.width =
    percentage + '%';

document.getElementById('progressText').textContent =
    percentage + '%';
        }
    };
};


// حذف کار
const deleteItem = (e) => {

    let contactId = Number(
        e.target.closest('li').getAttribute('data-contact-id')
    );

    let transaction = db.transaction(['contacts'], 'readwrite');

    let objectStore = transaction.objectStore('contacts');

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
