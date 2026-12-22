
        let db;

        const myName = document.querySelector('#work');
        const startTime = document.querySelector('#startTime');
        const endTime = document.getElementById('endTime');
        const day = document.getElementById('day');
        const form = document.querySelector('form');
        const list = document.querySelector('ul');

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

            let NewItem = {
                work: myName.value.trim(),
                startTime: startTime.value.trim(),
                endTime: endTime.value.trim(),
                day: day.value.trim()
            };

            let transaction = db.transaction(['contacts'], 'readwrite');
            let objectStore = transaction.objectStore('contacts');

            objectStore.add(NewItem);

            transaction.oncomplete = () => {

                myName.value = '';
                startTime.value = '';
                endTime.value = '';


                displayData();
            };

            transaction.onerror = () => {
                console.log('Error adding contact');
            };
        };

        const displayData = () => {

            list.innerHTML = '';

            let transaction = db.transaction(['contacts'], 'readonly');
            let objectStore = transaction.objectStore('contacts');

            objectStore.openCursor().onsuccess = (e) => {

                let cursor = e.target.result;

                if (cursor) {

                    let listItem = document.createElement('li');

                    let name = document.createElement('span');
                    let start = document.createElement('span');
                    let end = document.createElement('span');
                    let dayText = document.createElement('span');
                    let user = document.createElement('span');

                    let timeorder = document.createElement('div');

                    name.textContent = cursor.value.work;
                    start.textContent = cursor.value.startTime;
                    end.textContent = cursor.value.endTime;
                    dayText.textContent = cursor.value.day;

                    let line = document.createElement('span');
                    line.textContent = ' - ';

                    name.classList.add('work-order');
                    start.classList.add('starttime-order');
                    end.classList.add('endtime-order');
                    dayText.classList.add('day-order');
                    timeorder.classList.add('time-order');

                    timeorder.appendChild(start);
                    timeorder.appendChild(line);
                    timeorder.appendChild(end);

                    listItem.appendChild(name);
                    listItem.appendChild(timeorder);
                    listItem.appendChild(dayText);

                    listItem.setAttribute(
                        'data-contact-id',
                        cursor.value.id
                    );

                    let deleteButton = document.createElement('button');
                    deleteButton.type = 'button';

                    deleteButton.innerHTML = `
                        <img src="./image/icons8-trash-100.png" style="    filter: brightness(0) saturate(100%)invert(17%) sepia(95%) saturate(6500%)hue-rotate(355deg) brightness(100%) contrast(110%);" alt="حذف">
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

        const deleteItem = (e) => {

            let contactId = Number(
                e.target.closest('li').getAttribute('data-contact-id')
            );

            let transaction = db.transaction(['contacts'], 'readwrite');
            let objectStore = transaction.objectStore('contacts');

            objectStore.delete(contactId);

            transaction.oncomplete = () => {
                console.log(`Contact ${contactId} deleted`);
                displayData();
            };
        };

        form.addEventListener('submit', addData);

