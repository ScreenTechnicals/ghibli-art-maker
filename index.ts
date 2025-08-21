// https://replicate.com/colinmcdonnell22/ghiblify-3?input=nodejs

import chalk from "chalk";
import figlet from "figlet";
import { readFile, writeFile } from "fs/promises";
import inquirer from "inquirer";
import path from "path";
import Replicate from "replicate";

type OutputFormat = "jpg" | "png"

const model = "colinmcdonnell22/ghiblify-3:407b7fd425e00eedefe7db3041662a36a126f1e4988e6fbadfc49b157159f015"

const generateGhibliArt = async (image: string, promptStrength: number = 0.7, outputFormat: OutputFormat = "jpg") => {
    try {
        const parsedImg = parseImage(image);

        if (!parsedImg) {
            throw new Error("Image Generation Failed");
        }

        const replicate = new Replicate({
            auth: process.env.REPLICATE_API_TOKEN
        });
        const input = {
            image: parsedImg,
            prompt: "recreate this image in ghibli style image and make it look similar",
            lora_scale: 0.85,
            output_format: outputFormat,
            output_quality: 100,
            prompt_strength: promptStrength,
        };

        const output = await replicate.run(model, { input });
        const timestamp = new Date().toUTCString()

        for (const [_index, item] of Object.entries(output)) {
            await writeFile(`output_${timestamp}.jpg`, item);
        }
    } catch {
        throw new Error("Image Generation Failed");
    }
}

const parseImage = async (image: string) => {
    try {
        if (image.startsWith("http://") || image.startsWith("https://")) {
            return image
        }

        const imageBuffer = await readFile(image);
        const extImg = path.extname(image.toLowerCase()).replace(".", "")

        if (!["png", "jpg", "jpeg"].includes(extImg)) {
            throw new Error("Invalid Image format");
        }

        const base64Img = imageBuffer.toString('base64');

        return `data:image/png;base64,${base64Img}`
    } catch {
        throw new Error("Image is Invalid!");
    }
}

console.log(chalk.cyan("\n", figlet.textSync("ghibli art cli", {
    font: "ANSI Shadow",
    horizontalLayout: "full",
    verticalLayout: "default",
}), "\n"));

try {
    const { image, promptStrength, outputFormat } = await inquirer.prompt([{
        type: "input",
        name: "image",
        message: "Enter the image path: ",
    },
    {
        type: "input",
        name: "promptStrength",
        message: "Enter the prompt strength(0-1): ",
        default: "0.7",
        validate: (value: string) => 0 < Number(value) && Number(value) <= 1
    },
    {
        type: "input",
        name: "outputFormat",
        message: "Enter the output format(jpg/png): ",
        default: "jpg",
        validate: (value: string) => value === "jpg" || value === "png"
    },
    ])

    generateGhibliArt(image, Number(promptStrength), outputFormat);

} catch (err) {
    if (err instanceof TypeError) {
        console.log(chalk.red("TypeError:", err.message));
    } else {
        console.log(chalk.red("Image Creation Failed"));
    }
}




