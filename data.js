export const menuArray = [
    {
        name: "Pizza",
        ingredients: ["pepperoni", "mushroom", "mozzarella"],
        id: 0,
        price: 14,
        emoji: "🍕",
        image: "./images/pizza.png",
        alt: "mouth watering slice of cheese and pepperoni pizza",
        type: "food"
    },
    {
        name: "Hamburger",
        ingredients: ["beef", "cheese", "lettuce"],
        id: 1,
        price: 12,
        emoji: "🍔",
        image: "./images/burger.png",
        alt: "fresh hamburger on a toasty poppy seed bun",
        type: "food"
    },
        {
        name: "Beer",
        ingredients: ["grain, hops, yeast, water"],
        id: 2,
        price: 12,
        emoji: "🍺",
        image: "./images/beer.png",
        alt: "golden beer in a pint glass with foam pouring over",
        type: "beverage"
    }
]

export const tipOptionsArray = [];

export function populateTipOptionsArray() {
    const option1Percentage = 15;
    const upPercentagesBy = 5;
    let percentageIterationStarter = option1Percentage - upPercentagesBy;
    
    for (let i = 0; i < 3; i++) {
        tipOptionsArray.push({
            id: `radio-option-${i + 1}`,
            multiplier: (percentageIterationStarter += upPercentagesBy) / 100,
        });
        const readablePercentage = 
            (Math.round((tipOptionsArray[i].multiplier * 100) * 100) / 100);
        tipOptionsArray[i].tipPercentage = readablePercentage;
    }
}