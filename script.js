// Seletores principais
const actionButtons = Array.from(document.querySelector('form').querySelectorAll('button'));

const pages = document.querySelectorAll('.page');
const navItems = document.querySelectorAll('.nav-list li');

const navButtons = document.querySelectorAll('button.nav-step')

const typingInputs = document.querySelectorAll('#step-1 input');

const billingSlider = document.querySelector('.slider');
const monthlyInput = document.querySelector('input#monthly');
const yearlyInput = document.querySelector('input#yearly');

const plansPricing = document.querySelectorAll('.plan-pricing');
const plans = document.querySelectorAll('.plan');

const addonsPricing = document.querySelectorAll('.addon-pricing');

const table = document.querySelector('.confirmation');

// Estado inicial
let pageNumber = 1;
let isMonthlyBilling = true;
const startingTable = table.innerHTML;
let isValid = false;

// Funções utilitárias
function toggleClass(element, className, condition) {
  element.classList[condition ? 'remove' : 'add'](className);
}

function updateCheckedAttribute(element, isChecked) {
  isChecked ? element.setAttribute('checked', '') : element.removeAttribute('checked');
}

function formatBillingPeriod() {
  return isMonthlyBilling ? 'mo' : 'yr';
}

function updatePageVisibility() {
  pages.forEach(page => { 
    toggleClass(page, 'hidden', page.id.includes(pageNumber));
    if (page.id.includes('4')) {
      updateConfirmationTable();
    }
  });

  navButtons.forEach(button => {
    if (pageNumber < pages.length) {
      button.classList[(pageNumber == button.value ? 'add' : 'remove')]('current-page');
    }
  });
}

function validateInput(input) {
  if (input.value == '') {
    isValid = false;
    input.classList.add('invalid');
  } else {
    input.classList.remove('invalid');
  }

  const invalidInputs = document.querySelector('.invalid');
  if (!invalidInputs) {
    isValid = true;
  }
}

function updateConfirmationTable() {  
  table.innerHTML = startingTable;
  const changePlanButton = actionButtons.find(button => {
    return button.classList.contains('change-plan');
  });
  const changePlanButtonIndex = actionButtons.indexOf(changePlanButton);
  
  actionButtons[changePlanButtonIndex] = document.querySelector('.change-plan');
  actionButtons[changePlanButtonIndex].addEventListener('click', () => {
    jumpToPage(parseInt(this.dataset.jump));
  })

  const planPrice = updateChosenPlan();  
  const totalAddonsPrice = updateChosenAddons();
  const totalPrice = totalAddonsPrice + planPrice;

  const totalPriceElement = document.querySelector('tfoot .price');
  const billingPeriodElement = document.querySelector('tfoot .billing-period');
  const periodElement = document.querySelector('tfoot .period');

  totalPriceElement.textContent = totalPrice;
  billingPeriodElement.textContent = isMonthlyBilling ? 'month' : 'year';
  periodElement.textContent = formatBillingPeriod();
}

function updateChosenPlan() {
  const chosenPlanNameElement = document.querySelector(".chosen-plan__inner .card-name");
  const chosenPlanPriceElement = document.querySelector(".chosen-plan-price");  

  const chosenPlan = document.querySelector('.plan:has(+ input:checked)');
  const chosenPlanName = chosenPlan.querySelector('.card-name').textContent;
  const chosenPlanPrice = chosenPlan.querySelector('.price').textContent;
  
  chosenPlanNameElement.innerHTML = `${chosenPlanName} &#40;${isMonthlyBilling ? 'Monthly' : 'Yearly'}&#41;`;
  chosenPlanPriceElement.innerHTML = `&dollar;${chosenPlanPrice}/${formatBillingPeriod()}`;

  return parseInt(chosenPlanPrice);
}

function updateChosenAddons() {
  const checkedAddonsNames = getCheckedAddons('.card-name');
  const checkedAddonsPrices = getCheckedAddons('.addon-pricing .price');

  let totalPrice = 0;

  if (checkedAddonsNames.length === 0) return totalPrice;

  const checkedAddons = [];
  checkedAddonsNames.forEach((addonName, index) => {
    checkedAddons[index] = {
      name: addonName,
      price: checkedAddonsPrices[index]
    }
    totalPrice += parseInt(checkedAddonsPrices[index]);
  })

  checkedAddons.forEach(addon => {
    const tableRow = document.createElement('tr');

    const addonName = document.createElement('td');
    addonName.classList.add('description');
    addonName.innerText = addon.name;

    const addonPrice = document.createElement('td');
    addonPrice.innerText = `+$${addon.price}/${formatBillingPeriod()}`;

    table.appendChild(tableRow);
    tableRow.appendChild(addonName);
    tableRow.appendChild(addonPrice);
  })
  return totalPrice;
}

function getCheckedAddons(selector) {
  return Array.from(document.querySelectorAll(`.addon:has(input:checked) ${selector}`)).map(element => element.textContent);
}

function updatePricingElementContent(pricing, priceMultiplier, period) {
  const priceElement = pricing.querySelector(".price");
  const periodElement = pricing.querySelector(".period");

  const basePrice = parseInt(priceElement.textContent);

  priceElement.textContent = basePrice * priceMultiplier;
  periodElement.textContent = period;
}

function updatePrices() {
  const yearlyMultiplier = 10;
  const multiplier = isMonthlyBilling ? 1/yearlyMultiplier : yearlyMultiplier;
  const period = formatBillingPeriod();

  [plansPricing, addonsPricing].forEach(nodeList => {
    nodeList.forEach(pricing => {
      updatePricingElementContent(pricing, multiplier, period);
    }); 
  })

  plans.forEach(plan => {
    const bonus = plan.querySelector('.bonus');
    if (isMonthlyBilling && bonus) {
      bonus.remove();
    } else if (!isMonthlyBilling && !bonus) {
      const newBonus = document.createElement('span');
      newBonus.classList.add('bonus', 'description');
      newBonus.textContent = '2 months free';
      plan.querySelector('.plan-info').appendChild(newBonus);
    }
  })
}

function toggleBillingPeriod() {
  updateCheckedAttribute(monthlyInput, isMonthlyBilling)
  updateCheckedAttribute(yearlyInput, !isMonthlyBilling)
  updatePrices();
}

function goToNextPage() {
  if (pageNumber == 1) {
    typingInputs.forEach(input => {
      validateInput(input);
    })
  }

  updatePageVisibility();
}

function jumpToPage(jump) {
  // Se o número da página for maior do que o total de páginas, o define de volta para o número da última página
  if (isValid) {
    pageNumber = Math.min(pageNumber + jump, pages.length);
  }
  goToNextPage();
}

// Event listeners
actionButtons.forEach(button => button.addEventListener('click', () => {
  jumpToPage(parseInt(button.dataset.jump));
}))

navItems.forEach(item => item.addEventListener('click', () => {
  if (isValid) {
    pageNumber = parseInt(item.querySelector('.nav-step').value);
  }
  goToNextPage();
}))

typingInputs.forEach(input => input.addEventListener('input', () => {
  validateInput(input);
}));

billingSlider.addEventListener('click', () => {
  isMonthlyBilling = !isMonthlyBilling;
  toggleBillingPeriod();
});

monthlyInput.addEventListener('click', () => {
  if (!isMonthlyBilling) {
    isMonthlyBilling = true;
    toggleBillingPeriod();
  }
})

yearlyInput.addEventListener('click', () => {
  if (isMonthlyBilling) {
    isMonthlyBilling = false;
    toggleBillingPeriod();
  } 
})

// Inicializações
updatePageVisibility();