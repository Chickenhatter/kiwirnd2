import { config } from './config.js';
//Hi kyle, :3c, pls don't steal my keys

let resultsContainer = document.getElementById('results');
//pressing buttons
async function toggleCheckIn(person, buttonElement, statusTextElement) {
    const newStatus = !person.checked_in;

    try {
        buttonElement.disabled = true;
        const response = await fetch(
        `${config.apiUrl}?id=eq.${encodeURIComponent(person.id)}`,
        {
            method: 'PATCH',
            headers: {
            'apikey': config.apiKey,
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
            },
            body: JSON.stringify({ checked_in: newStatus })
        }
        );
        
        if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        person.checked_in = newStatus;
        chckinout(buttonElement, statusTextElement, person.checked_in);
        updateCounts();
    } catch (error) {
        resultsContainer.textContent = 'Failed to update check-in status'
        console.error('Failed to update check-in status:', error);
    } finally {
        buttonElement.disabled = false;
    }
}


function chckinout(buttonElement, statusTextElement, isCheckedIn) {
    statusTextElement.textContent = isCheckedIn ? 'Status: Checked In' : 'Status: Checked Out';
    buttonElement.classList.toggle('checked-in', Boolean(isCheckedIn));
    buttonElement.classList.toggle('checked-out', !isCheckedIn);
}

//make the humans boxes/fetch
async function fetchTable(searchName) {
    searchName = title(searchName)
    try {
        const response = await fetch(`${config.apiUrl}?select=*&first_name=ilike.${encodeURIComponent(searchName)}`,{
            headers: {
            'apikey': config.apiKey,
            'Authorization': `Bearer ${config.apiKey}`
            }
        }
        );
        if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const data = await response.json();

        if (!resultsContainer) {
        resultsContainer = document.createElement('div');
        resultsContainer.id = 'results';
        document.body.appendChild(resultsContainer);
        }

        //for each person magic boxes
        resultsContainer.innerHTML = '';

        if (data.length === 0) {
        resultsContainer.textContent = 'No matching people found.';
        return;
        }

        data.forEach(person => {
            const eurydice = document.createElement('button');
            eurydice.type = 'button';
            if (!person.consent_signed) {
                eurydice.className = 'wlpn';
            } else {
                eurydice.className = 'lolhuman';
            }
            const nameHeading = document.createElement('p');
            nameHeading.textContent = `${person.first_name} ${person.last_name}`;

            const dobParagraph = document.createElement('p');
            dobParagraph.textContent = `Date of Birth: ${person.date_of_birth}`;

            const consentual = document.createElement('p');
            consentual.textContent = `Consent: ${person.consent_signed}`;
            const statusParagraph = document.createElement('p');
            statusParagraph.className = 'status-text';
            chckinout(eurydice, statusParagraph, person.checked_in);

            eurydice.addEventListener('click', () => {
                toggleCheckIn(person, eurydice, statusParagraph);
            });

            eurydice.appendChild(nameHeading);
            eurydice.appendChild(dobParagraph);
            eurydice.appendChild(consentual);
            eurydice.appendChild(statusParagraph);
            resultsContainer.appendChild(eurydice);
        });

    } catch (error) {
        resultsContainer.textContent = 'Sorry, I cannot connect to database'
        console.error('Fetch error:', error);
    }
}

//inputs
const textfield = document.getElementById('userInput');
const button = document.getElementById('actionBtn');

button.addEventListener('click', () => {
    updateCounts();
    const text = textfield.value.trim();
    if (text) {
        fetchTable(text);
        textfield.value = '';
    }
});

textfield.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        button.click();
    }
});






const currentin = document.getElementById('innow');
const possibly = document.getElementById('possible');

async function updateCounts() {
    try {
        const response = await fetch(`${config.apiUrl}?select=checked_in`, {
            headers: {
                'apikey': config.apiKey,
                'Authorization': `Bearer ${config.apiKey}`
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const data = await response.json();

        const chicken = data.filter(row => row.checked_in === true).length;
        const rows = data.length;

        currentin.textContent = chicken;
        possibly.textContent = rows;

    } catch (error) {
        resultsContainer.textContent = 'Sorry, I cannot connect to database'
        console.error('Fetch error:', error);
    }
}

updateCounts();




function title(str) {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}