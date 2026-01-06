const form = document.getElementById('optionsForm');
const newValueInput = document.getElementById('newValue');

const getTab = async () => {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab && tab.url) {
      return tab;
    } else {
      errorField.textContent = 'No active tab found.';
    }
  } catch (error) {
    console.error('Error fetching active tab:', error);
    errorField.textContent = 'Error fetching active tab.' + error;
  }
  return null;
};

const setPlaceHolder = async() => {
  const tab = await getTab();
  newValueInput.value = tab.url;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const newValue = newValueInput.value.trim();
  if (newValue) {
    chrome.storage.sync.get(['savedValues'], ({ savedValues = [] }) => {
      const updatedValues = [...savedValues, newValue];
      chrome.storage.sync.set({ savedValues: updatedValues }, () => {
        newValueInput.value = '';
      });
    });
  }
});

document.addEventListener('DOMContentLoaded', setPlaceHolder);
