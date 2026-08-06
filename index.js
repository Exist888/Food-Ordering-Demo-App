import { menuArray, tipOptionsArray, populateTipOptionsArray } from "./data.js";

const viewCartBtn = document.getElementById("view-cart-btn");
const menuItemsSection = document.getElementById("menu-items-section");
const cartSection = document.getElementById("cart-section");

let cartArray = [];
let calculationsObj = { 
    offerComboDiscount: true,
    applyDiscountYet: false,
    salesTaxPercentage: 6.25,
    discountPercentage: 15, 
};

function renderPromoBar() {
    const promoBar = document.getElementById("promo-bar");
    if (calculationsObj.offerComboDiscount) {
        promoBar.innerHTML = `
            <p><span>SAVE ${calculationsObj.discountPercentage}% TODAY - </span>
                When You Combine a Meal With Drinks!</p>
            <button class="close-promo-bar" id="close-promo-bar">X</button>
        `;
        promoBar.addEventListener("click", function(e) {
            if (e.target.id === "close-promo-bar") {
                promoBar.style.display = "none";
            }
        });
    } else {
        promoBar.style.display = "none";
    }
}

function defineViewCartBtn() {
    viewCartBtn.addEventListener("click", function() {
        if (calculationsObj.total) {
            cartSection.scrollIntoView();
        } else {
            alert("Please add items to view your cart 😊 🛒");
        }
    });
    styleViewCartBtn();
}

function styleViewCartBtn() {
    window.addEventListener("scroll", function() {
        const header = document.querySelector("header"); // no . bc fetching element tag
        const headerBottom = header.getBoundingClientRect().bottom; // track element bottom
        const menuBottom = menuItemsSection.getBoundingClientRect().bottom;
        
        if (headerBottom <= 30 && menuBottom >= 360) { // pxls below headerBottom & above menuBtm
            viewCartBtn.style.position = "fixed";
            viewCartBtn.style.right = "20px";
            viewCartBtn.style.background = "linear-gradient(to right, #0049b8, #9900b8)";
            viewCartBtn.style.border = "none";
            viewCartBtn.addEventListener("mouseover", function() { // js for hover
                viewCartBtn.style.boxShadow = "3px 3px 3px #cfcfcf";
            });
            viewCartBtn.addEventListener("mouseout", function() { // js for after hover
                viewCartBtn.style.boxShadow = "none";
            });
        } else {
            viewCartBtn.style.position = "sticky";
            viewCartBtn.style.background = "rgba(0, 0, 0, 0.5)";
            viewCartBtn.style.border = "1px solid #a1a1a1";
            viewCartBtn.addEventListener("mouseover", function() {
                viewCartBtn.style.boxShadow = "3px 3px 0 #5bffc8";
            });
            viewCartBtn.addEventListener("mouseout", function() {
                viewCartBtn.style.boxShadow = "none";
            });
        }
    });
} 

function renderMenu() {
    menuArray.forEach((menuItem) => {
        menuItemsSection.innerHTML += `
            <div class="menu-items-container">
                <img class="menu-item-graphic" 
                    src="${menuItem.image}" alt="${menuItem.alt}">
                <div class="menu-item-details-column">
                    <h2 class="menu-item-name">${menuItem.name}</h2>
                    <p class="menu-item-ingredients">
                        ${menuItem.ingredients.join(", ")}</p>
                    <p class="menu-item-price prices">$${menuItem.price}</p>
                </div>
                <img class="plus-one-icon" data-plus-one-icon=
                    "${menuItem.name.toLowerCase()}" 
                    src="/images/cart-plus-1.png" alt="bright green shopping cart 
                    graphic with a 'plus one' notification">
                <button class="add-to-cart-round-btn" 
                    data-plus-btn="${menuItem.name.toLowerCase()}">+
                </button>
            </div>
            <div class="menu-divider-line"></div>
        `;
    });
} 

function updateCartStats() {
    menuArray.forEach((menuItem) => {
        menuItem.cartCount = 0; // new key value pair added to each object in array
    });
    menuItemsSection.addEventListener("click", (e) => {
        menuArray.forEach((menuItem) => {
            if (menuItem.name.toLowerCase() === e.target.dataset.plusBtn) {
                menuItem.cartCount++;
                
                const updatedPrice = menuItem.price * menuItem.cartCount;
                menuItem.updatedPrice = updatedPrice; // new key value added to object if btn click
                
                renderItemAddedAnimation(e); // passing event into next function
                pushToCart(); // no need for param as we affected global variable
            }
        });
    });
}

function renderItemAddedAnimation(e) {
    const plusBtnsList = menuItemsSection.querySelectorAll("[data-plus-btn]"); // returns Node List
    const plusOneIconsList = menuItemsSection.querySelectorAll("[data-plus-one-icon]"); // "
    const plusBtnsArray = Array.from(plusBtnsList); // convert NodeList to array so we can use .find
    const plusOneIconsArray = Array.from(plusOneIconsList);

    if (plusBtnsArray.includes(e.target)) { // e.target returns full object not just a value
        const matchingIcon = plusOneIconsArray.find(function(icon) { // .find returns 1 matching
            return e.target.dataset.plusBtn === icon.dataset.plusOneIcon; 
        });
        matchingIcon.style.display = "block"; // makes matching animated cart visible
        setTimeout(function() {
            matchingIcon.style.display = "none";
        }, 750);
    }
}

function pushToCart() {
    cartArray = []; // empty at each push to avoid duplicates - NO EFFECT on menuArray :)
    menuArray.forEach((menuItem) => {
        if (menuItem.cartCount > 0) {
            cartArray.push(menuItem);
            qualifyForComboDiscount();
        } else {
            calculatePreTotal();
        }
    });
}

function qualifyForComboDiscount() {
    if (calculationsObj.offerComboDiscount) {
        let discountCheckArray = cartArray.map(function(cartItem) {
            return cartItem.type;
        });
        if (discountCheckArray.includes("food") 
            && discountCheckArray.includes("beverage")) {
            calculationsObj.applyDiscountYet = true;
        } else {
            calculationsObj.applyDiscountYet = false; // useful to second flow after removing item
        }
    }
    calculatePreTotal();
}

function calculatePreTotal() {
    let preTotal = 0;
    
    for (let i = 0; i < cartArray.length; i ++) {
        preTotal += cartArray[i].updatedPrice;
    }
    
    if (calculationsObj.applyDiscountYet) {
        applyDiscount(preTotal);
    } else {
        calculationsObj.preTotal = preTotal;
        calculateSalesTax();
    }
}

function applyDiscount(preTotal) {
    const discountMultiplier = (100 - calculationsObj.discountPercentage) / 100;
    const updatedPreTotal = preTotal * discountMultiplier;
    const discountInDollars = preTotal - updatedPreTotal;
            
    calculationsObj.discountMultiplier = discountMultiplier;
    calculationsObj.discountInDollars = discountInDollars;
    calculationsObj.preTotal = updatedPreTotal;
    
    calculateSalesTax();
}

function calculateSalesTax() { // ATTN: refactor without const
    const salesTax = Math.round
        (calculationsObj.preTotal * calculationsObj.salesTaxPercentage) / 100;
    calculationsObj.salesTax = salesTax;
    
    calculateTotal();
}

function calculateTotal() {
    const totalPreTip = calculationsObj.preTotal + calculationsObj.salesTax;
    const totalWithTip = totalPreTip + calculationsObj.preTotal * calculationsObj.tipValue;
    
    if (calculationsObj.tipValue) {
        calculationsObj.total = totalWithTip;
    } else {
        calculationsObj.total = totalPreTip;
    }
    
    renderCart();
    renderPaymentModal();
}

function renderCart() {
    cartSection.classList.remove("hidden");
    cartSection.innerHTML = `
        <h2 class="cart-section-title">Your Order</h2>
    `;
    cartArray.forEach((cartItem) => {
        cartSection.innerHTML += `
            <div class="cart-item-rows shopping-cart-rows"
                id="${cartItem.name.toLowerCase()}">
                <h3 class="cart-item-name no-margin">
                    ${cartItem.name}</h3>
                <p class="cart-item-counter mini no-margin">
                    (x ${cartItem.cartCount})</p>
                <button class="remove-item-btn mini no-margin"
                    data-remove="${cartItem.name.toLowerCase()}">remove</button>
                <p class="cart-item-price prices pricing-row">
                    $${cartItem.updatedPrice}</p>
            </div>
        `;
    });
    cartSection.innerHTML += `                          
        <div class="cart-divider-line"></div>       
                      
        <div class="discount-row shopping-cart-rows">
            <p class="discount-title mini no-margin">
                ${calculationsObj.applyDiscountYet ? 
                    `${calculationsObj.discountPercentage}% Combo Discount!` : ""}</p>
            <p class="discount-calc mini no-margin pricing-row">
                ${calculationsObj.applyDiscountYet ? 
                    "- $" + calculationsObj.discountInDollars.toFixed(2) : ""}</p>
        </div>
        
        <div class="sales-tax-row shopping-cart-rows">
            <p class="sales-tax-title mini no-margin">
                ${calculationsObj.total > 0 ? 
                    calculationsObj.salesTaxPercentage + "% Sales Tax" : ""}</p>
            <p class="sales-tax-calc mini no-margin pricing-row">
                ${calculationsObj.total > 0 ?
                    "$" + calculationsObj.salesTax.toFixed(2) : ""}</p>
        </div> 
        
        <div class="tip-info-row shopping-cart-rows">
            <p class="tip-info-title mini no-margin">
                ${calculationsObj.readableTipValue && calculationsObj.total > 0 ? 
                    calculationsObj.readableTipValue + "% Tip - THANK YOU!" : ""}</p>
            <p class="tip-info-calc mini no-margin pricing-row">
                ${calculationsObj.tipValue && calculationsObj.total > 0 ? 
                    "$" + (calculationsObj.tipValue * calculationsObj.preTotal).toFixed(2) : ""}</p>
        </div> 
        
        <div class="total-price-row shopping-cart-rows">
            <h3 class="total-price-title no-margin">Total Price</h3>
            <p class="total-price-calc prices no-margin pricing-row">
                $${calculationsObj.total.toFixed(2)}</p>
        </div>
        
        <div class="tip-prompt">
            <h2 class="ask-for-tip">
                Would you like to add a tip today?</h2>
        </div>   
        <div class="radio-btns-container"></div>
    `;
    renderTipOptions();
    cartSection.innerHTML += `
        <button class="cta-btn" id="complete-order-btn">Complete Order</button> 
    `;
    enableRemoveItem();
}

// see last line of forEach loop - if else to dynamically render checked attribute
function renderTipOptions() {
    const radioBtnsContainer = document.querySelector(".radio-btns-container");
    tipOptionsArray.forEach(function(tipOption) {
        radioBtnsContainer.innerHTML += `
            <div class="radio-label-column">
                <label for="${tipOption.id}">${tipOption.tipPercentage}%</label>
                <p id="${tipOption.id}-percentage">
                    $${(tipOption.multiplier * calculationsObj.preTotal).toFixed(2)}</p>
            </div>
            <input class="radio-btn" id="${tipOption.id}"  
                type="radio" value="${tipOption.multiplier}" name="radio-btn"
                ${tipOption.multiplier === calculationsObj.tipValue ? " checked" : ""}>
        `;
    });
    radioBtnsContainer.innerHTML += `
        <button class="deselect-btn" id="deselect-btn">deselect</button>
    `;
    getTipSelection();
}

function getTipSelection() {
    document.addEventListener("change", function(e) {
        if (e.target.name === "radio-btn") { // "if" fixed issue with cc input updating tip - whew!
            calculationsObj.tipValue = Number(e.target.value); // value is string until converted
            calculationsObj.readableTipValue = calculationsObj.tipValue * 100;
            calculatePreTotal();   
        }
    });
    setTimeout(handleRemoveTip, 0); // let browser process change event before click event
}

function handleRemoveTip() {
    const deselectBtn = document.getElementById("deselect-btn");
    deselectBtn.addEventListener("click", function(e) {
        calculationsObj.tipValue = null;
        calculationsObj.readableTipValue = null;
        
        calculatePreTotal(); 
    });
}

function enableRemoveItem() {
    const cartItemRows = document.querySelectorAll(".cart-item-rows");
    cartItemRows.forEach(function(cartItemRow) {
        cartItemRow.removeEventListener("click", handleRemoveItem); // remove previous listeners...
        cartItemRow.addEventListener("click", handleRemoveItem); // to avoid removing by more than 1
    });
}

function handleRemoveItem(e) {
    if (!e.target.dataset.remove) { // Check if the clicked element is the correct one
        return; // Exit if the target doesn't have the dataset.remove attribute
    }
    e.stopPropagation(); // Stop event propagation to prevent it from bubbling up
    
    const itemToRemove = menuArray.find(function(menuItem) { // .find returns single matching item..
        return e.target.dataset.remove === menuItem.name.toLowerCase(); // from and in same array
    });
    
    if (itemToRemove && itemToRemove.cartCount > 0) {
        itemToRemove.cartCount--;
        itemToRemove.updatedPrice = itemToRemove.cartCount * itemToRemove.price;
    }
    if (itemToRemove.cartCount === 0) { // If the item count reaches 0, hide the row
        const cartItemRow = e.target.closest(".cart-item-rows"); // Find row containing clicked item
        cartItemRow.style.display = "none";
    }
    pushToCart(); // Update cart and recalculate totals - plush to cart starts chain of calculations
}

function scrollToMenu() {
    const scrollToMenuBtn = document.querySelector(".scroll-to-menu-btn");
    window.addEventListener("scroll", function() {
        const menuItemsSectionBottom = menuItemsSection.getBoundingClientRect().bottom;
        
        if (menuItemsSectionBottom <= 80) {
            scrollToMenuBtn.style.display = "flex";
        } else {
            scrollToMenuBtn.style.display = "none";
        }
    });
    scrollToMenuBtn.addEventListener("click", function() {
        menuItemsSection.scrollIntoView();
    });
}

let emptyCartAlertOn = false; // flag to fix non-stop alert after first alert

function renderPaymentModal() {
    const paymentModal = document.querySelector(".payment-modal-container");
    
    document.addEventListener("click", function(e) {
        if (e.target.id === "complete-order-btn" && calculationsObj.total === 0
            && !emptyCartAlertOn) {
            alert("Please add items before attempting to order 😊");
            emptyCartAlertOn = true;
            setTimeout(function() {
                emptyCartAlertOn = false;
            }, 500);
        } else if (e.target.id === "complete-order-btn" && calculationsObj.total !== 0) {
            paymentModal.classList.remove("hidden");
        } else if (!paymentModal.contains(e.target)) { // contains not includes to 
            paymentModal.classList.add("hidden"); // (cont) check list or container
        }
    });
    document.getElementById("pay-btn-text").innerHTML = `
        Pay $${calculationsObj.total.toFixed(2)}
    `;
    validatePaymentForm(paymentModal);
}

let invalidFormAlertOn = false; // flag to fix non-stop alert after first alet

function validatePaymentForm(paymentModal) {
    const paymentForm = document.querySelector(".payment-modal-form");
    const inputName = document.getElementById("input-name");
    const inputCardNumber = document.getElementById("input-card-number");
    const inputCVV = document.getElementById("input-cvv");
    
    function handleValidation (input, customMessage) { // same function for 3 sets of params
        input.addEventListener("input", function(e) {
            input.setCustomValidity("");
            if (input === inputCardNumber) {
                // let value = e.target.value.replace(/\D/g, ''); // remove non-digits
                let value = e.target.value;
                if (value.length > 4) {
                    value = value.replace(/(\d{4})(?=\d)/g, '$1-'); // insert hyphens every 4 digits
                }
                e.target.value = value; // update input field with formatted value
            }
            if (!input.validity.valid) {
                input.setCustomValidity(customMessage);
            }
            input.reportValidity();
        });
    }
    
    handleValidation(inputName, "Please enter a name - no numbers 😊");
    handleValidation(inputCardNumber, "Enter any 16 digits - no need for a real card number 😊");
    handleValidation(inputCVV, "Enter any three digits - no need for a real CVV 😊");
    
    function resetInputValues() {
        inputName.value = "";
        inputCardNumber.value = "";
        inputCVV.value = "";
    }
    
    document.getElementById("complete-order-btn").addEventListener("click", function() {
        resetInputValues();
    });
    
    paymentForm.addEventListener("submit", function(e) {
        if ((!inputName.validity.valid || !inputCardNumber.validity.valid 
            || !inputCVV.validity.valid) && !invalidFormAlertOn) {
            e.preventDefault();
            resetInputValues();
            setTimeout(function() {
                alert("Please follow the pop-up guides as you type. Enter a name, pseudo-card number, and CVV before proceeding 😊");
            }, 0);
            invalidFormAlertOn = true;
            setTimeout(function() {
                invalidFormAlertOn = false;
            }, 500);
        } else if (inputName.validity.valid && inputCardNumber.validity.valid 
            && inputCVV.validity.valid) {
            e.preventDefault();
            const formData = { // creating new object, pass into next function
                name: inputName.value,
                cardNumber: inputCardNumber.value,
                cvv: inputCVV.value
            }
            document.getElementById("scroll-to-menu-btn").style.opacity = "0";
            document.getElementById("view-cart-btn").style.display = "none";
            paymentModal.classList.add("hidden");
            cartSection.classList.add("hidden");
            menuItemsSection.classList.add("hidden");
            renderThankYouSection(formData);
        }
    });
}

function renderThankYouSection(formData) {
    const thankYouSection = document.getElementById("thank-you-section");
    const orderSummaryFlexContainer = document.querySelector(".order-summary-flex-container");
    const totalSummary = document.getElementById("total-summary");
    
    thankYouSection.classList.remove("hidden");
    thankYouSection.scrollIntoView();
    window.scrollBy(0, -30);
    
    document.querySelector(".thank-you-msg").textContent = `
        Thanks, ${formData.name}! Your order is on its way!
    `;
    
    orderSummaryFlexContainer.innerHTML = ""; // clear order summary to prevent duplicates
    
    cartArray.forEach(function(cartItem) {
        orderSummaryFlexContainer.innerHTML += `
            <p>${cartItem.emoji} ${cartItem.cartCount > 1 ? 
                cartItem.cartCount + " " + cartItem.name + "s" : 
                cartItem.cartCount + " " + cartItem.name}</p>
        `;
    });
    
    totalSummary.innerHTML = `
        You Paid: $${calculationsObj.total.toFixed(2)} in Monopoly USD
        <small id="thank-you-for-tip">
            ${calculationsObj.readableTipValue ? 
            "(Thank you for your " + calculationsObj.readableTipValue + "% tip!)" : ""}
        </small>
    `;
    
    document.querySelector(".fa-house").addEventListener("click", function() {
        location.reload(); // page refresh on click
        window.scrollTo(0, 0);
    });
    
    styleStarRatings(formData);
}

function styleStarRatings(formData) {
    const starsList = document.querySelectorAll(".fa-star");
    const starsArray = Array.from(starsList);
    const ratingStarsContainer = document.querySelector(".rating-stars-container");
    
    starsArray.forEach(function(star) {
        star.style.color = "#919191";
        star.style.opacity = "1";
    });
    
    ratingStarsContainer.addEventListener("mouseover", handleEvent);
    ratingStarsContainer.addEventListener("mouseout", handleEvent);
    ratingStarsContainer.addEventListener("click", handleEvent);
    
    function handleEvent(e) {
        if (e.target.classList.contains("fa-star")) {
            const eventStarIndex = e.target.dataset.starIndex;
            
            if (e.type === "mouseover" || e.type === "click") {
                starsArray.forEach(function(star) {
                    if (star.dataset.starIndex <= eventStarIndex) {
                        star.style.color = "#ff5b14";
                        star.style.opacity = "0.8";
                    } else if (star.dataset.starIndex > eventStarIndex) {
                        star.style.color = "#919191";
                        star.style.opacity = "1";
                    }
                });
            }
            
            if (e.type === "mouseout") {
                starsArray.forEach(function(star) {
                    star.style.color = "#919191";
                    star.style.opacity = "1";
                });
            }
            
            if (e.type === "click") {
                ratingStarsContainer.removeEventListener("mouseout", handleEvent);
                ratingStarsContainer.removeEventListener("mouseover", handleEvent);
                
                document.querySelector(".rating-confirmation-container")
                    .classList.remove("hidden");
                document.querySelector(".order-summary-divider-line")
                    .scrollIntoView({behavior: "smooth"});
                
                handleStarRatings(formData, e.target);
            }
        }
    }
}

function handleStarRatings(formData, clickedStar) {
    const ratingConfirmationText = document.getElementById("rating-confirmation-text");
    const ratingConfirmationBtns = document.querySelector(".rating-confirmation-btns");
    const confirmRatingBtn = document.getElementById("confirm-rating-btn");
    const changeRatingBtn = document.getElementById("change-rating-btn");
    
    ratingConfirmationText.innerHTML = `
        You are selecting:<br> 
        <span id="rating-confirmation-text-bold">${clickedStar.ariaLabel}</span>
    `;
    
    ratingConfirmationBtns.classList.remove("hidden");
    
    changeRatingBtn.addEventListener("click", function() {
        ratingConfirmationText.innerHTML = `
            Click on a star to<br> 
            <span id="rating-change-text-bold">update your rating</span>
        `;
        ratingConfirmationBtns.classList.add("hidden");
        styleStarRatings(formData);
    });
    
    confirmRatingBtn.addEventListener("click", function() {
        const ratingContainer = document.querySelector(".rating-container");
        const feedbackRepliesContainer = document.querySelector(".feedback-replies-container");
        
        ratingContainer.classList.add("hidden");
        feedbackRepliesContainer.classList.remove("hidden");
        renderFeedbackReply(
            formData, 
            clickedStar, 
            ratingContainer,
            ratingConfirmationText,
            ratingConfirmationBtns, 
            feedbackRepliesContainer);
    });
}

let addCommentAlertOn = false;

function renderFeedbackReply(formData, clickedStar, ...rest) {
    const ratingContainer = rest[0];
    const ratingConfirmationText = rest[1];
    const ratingConfirmationBtns = rest[2];
    const feedbackRepliesContainer = rest[3];
    const feedbackReply = document.querySelector(".feedback-reply");
    const backArrow = document.querySelector(".fa-angle-left");
    
    feedbackReply.innerHTML = `
        <div class="form-container">
            <p class="feedback-reply-text">
                ${Number(clickedStar.dataset.starIndex) === 5 ? 
                `Thank you for your <span>${clickedStar.ariaLabel},</span> ${formData.name}! 
                <br><br>We are very glad you are having a great experience with us!<br><br>If you have any comments for us, please feel free to share them here.` : 
                (Number(clickedStar.dataset.starIndex) === 4 ? 
                `Thank you for your <span>${clickedStar.ariaLabel},</span> ${formData.name}.
                <br><br>We are glad you are having a good experience with us!<br><br>If you have any comments on how we can do even better, please feel free to share them here.` : 
                (Number(clickedStar.dataset.starIndex) === 3 ? 
                `We appreciate your honest <span>${clickedStar.ariaLabel},</span> ${formData.name}. 
                <br><br>We strive to give everyone a great experience.<br><br>If you have any comments on how we can improve for you, please feel free to share them here.` : 
                `We are sorry to hear about your <span>${clickedStar.ariaLabel},</span> 
                    ${formData.name}.
                <br><br>We would like to address your concerns and make it right.<br><br>Would you take a moment to write about your experience so we can resolve it for you?`))}
            </p>
            <textarea class="written-feedback" 
                placeholder="Type your message..." maxlength="700"></textarea>
            <button class="cta-btn" id="submit-written-feedback-btn" type="submit">
                Submit
            </button>
        </div>
        <small class="textarea-reply"></small>
    `;
    
    feedbackReply.removeEventListener("submit", handleSubmit); // helps avoid duplicates
    feedbackReply.addEventListener("submit", handleSubmit);
    
    function handleSubmit(e) {
        e.preventDefault();
        const writtenFeedback = feedbackReply.querySelector(".written-feedback");
            
        if ((writtenFeedback.value === "" || writtenFeedback.value === null)
            && !addCommentAlertOn) {
            alert("Please write a comment before clicking submit 😊");
            addCommentAlertOn = true;
            setTimeout(function() {
                addCommentAlertOn = false;
            }, 500);
        } else if (writtenFeedback.value !== "" && writtenFeedback.value !== null) {
            const writtenFeedback = document.querySelector(".written-feedback");
            const alreadyFeedbackDisplay = feedbackReply.querySelector(".written-feedback-display");
            if (alreadyFeedbackDisplay) {
                alreadyFeedbackDisplay.remove();
            }
            const writtenFeedbackDisplay = document.createElement("div"); // create div
            
            writtenFeedbackDisplay.classList.add("written-feedback-display"); // add class to div
            feedbackReply.appendChild(writtenFeedbackDisplay); // append div inside other div
            writtenFeedbackDisplay.textContent = `You wrote:\n\n"${writtenFeedback.value}"`; // 

            document.querySelector(".form-container").classList.add("hidden");
            feedbackReply.querySelector(".textarea-reply").innerHTML = `
                Thanks for writing, ${formData.name}.
                <br><br>We will use your feedback to improve your experience - and everyone's too.
            `; 
        }
    }
    
    backArrow.addEventListener("click", function() {
        ratingContainer.classList.remove("hidden");
        feedbackRepliesContainer.classList.add("hidden");
        ratingConfirmationBtns.classList.add("hidden");
        ratingConfirmationText.innerHTML = `
            Click on a star to<br> 
            <span id="rating-change-text-bold">update your rating</span>
        `;
        renderThankYouSection(formData);
    });
}

function init() {
    renderMenu();
    renderPromoBar();
    defineViewCartBtn();
    updateCartStats();
    populateTipOptionsArray();
    scrollToMenu();
}

init();

// console.log("Menu Array:", menuArray);
// console.log("Tip Options:", tipOptionsArray);
// console.log("Cart Array", cartArray);
// console.log("Calculations Obj", calculationsObj);