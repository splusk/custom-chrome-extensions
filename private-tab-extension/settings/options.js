const savedValuesList = document.getElementById('savedValues');

const displaySavedValues = () => {
  chrome.storage.sync.get(['savedValues'], ({ savedValues }) => {
    savedValuesList.innerHTML = '';
    if (savedValues && savedValues.length > 0) {
      savedValues.forEach((value, index) => {
        const li = document.createElement('li');
        li.textContent = value;
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Remove';
        deleteButton.style.marginLeft = '10px';
        deleteButton.style.cursor = 'pointer';
        deleteButton.onclick = () => {
          removeValue(index);
        };

        li.appendChild(deleteButton);
        savedValuesList.appendChild(li);
      });
    }
  });
};

const removeValue = index => {
  chrome.storage.sync.get(['savedValues'], ({ savedValues }) => {
    if (savedValues && savedValues.length > 0) {
      const updatedValues = savedValues.filter((_, i) => i !== index);
      chrome.storage.sync.set({ savedValues: updatedValues }, () => {
        displaySavedValues();
      });
    }
  });
};

document.addEventListener('DOMContentLoaded', displaySavedValues);
