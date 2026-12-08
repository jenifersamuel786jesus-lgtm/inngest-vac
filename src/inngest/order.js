
const { inngest } = require("./client");

const orderFunction = inngest.createFunction(
    {
        id: "process-order",

        concurrency: 2,
        debounce: {
            period: "5s",
            key: "event.data.orderId"
        },

        throttle: {
            limit: 5,
            period: "1m"
        },
        cancelOn: [
            {
                event: "order/cancelled",
                if: "async.data.orderId == event.data.orderId"
            }
        ],

        triggers: [
            { event: "order/placed" }
        ]
    },

    async ({ event, step }) => {

        console.log("Order received:", event.data.orderId);

        await step.sleep("wait-before-processing", "30s");

        const result = await step.run(
            "process-order",
            async () => {

                console.log("Processing:", event.data.orderId);

                return {
                    status: "Order processed",
                    orderId: event.data.orderId
                };
            }
        );

        return result;
    }
);

module.exports = { orderFunction };
