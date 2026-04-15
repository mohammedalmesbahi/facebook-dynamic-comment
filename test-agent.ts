import { chromium } from 'playwright';

// Custom delay function to simulate expected user wait times
const randomDelay = async (min: number, max: number) => {
    const ms = Math.floor(Math.random() * (max - min + 1) + min) * 1000;
    console.log(`Waiting for ${ms / 1000} seconds...`);
    await new Promise(resolve => setTimeout(resolve, ms));
};

async function main() {
    console.log('Starting Playwright UI test script for Facebook...');

    // ضع بيانات الدخول هنا
    const email = 'almesbahidev58@gmail.com';
    const password = 'M*NjT9Nh6nL++K-';

    if (!email || !password) {
        console.error('Error: Email or Password is missing.');
        process.exit(1);
    }

    // Launch Chromium in visible mode
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        // 1. Navigate to Facebook login URL
        console.log('Navigating to Facebook login page...');
        await page.goto('https://www.facebook.com/login', { waitUntil: 'domcontentloaded' });
        await randomDelay(3, 5);

        // 2. Fill in the email field
        console.log('Entering email...');
        // استخدام محددات متعددة للبريد الإلكتروني
        const emailSelectors = ['#email', 'input[name="email"]', 'input[autocomplete="username"]'];
        let emailField = null;
        for (const selector of emailSelectors) {
            try {
                emailField = await page.locator(selector).first();
                if (await emailField.count() > 0) break;
            } catch (e) { }
        }

        if (!emailField) throw new Error('Could not find email field');
        await emailField.fill(email);
        await randomDelay(2, 3);

        // 3. Fill in the password field
        console.log('Entering password...');
        const passwordSelectors = ['#pass', 'input[name="pass"]', 'input[type="password"]'];
        let passwordField = null;
        for (const selector of passwordSelectors) {
            try {
                passwordField = await page.locator(selector).first();
                if (await passwordField.count() > 0) break;
            } catch (e) { }
        }

        if (!passwordField) throw new Error('Could not find password field');
        await passwordField.fill(password);
        await randomDelay(2, 3);

        // 4. Click login button
        console.log('Clicking login button...');
        const loginButtonSelectors = [
            'button[name="login"]',
            'button[type="submit"]',
            'div[role="button"]:has-text("Log In")',
            'div[role="button"]:has-text("Log in")'
        ];

        let loginButton = null;
        for (const selector of loginButtonSelectors) {
            try {
                loginButton = await page.locator(selector).first();
                if (await loginButton.count() > 0) break;
            } catch (e) { }
        }

        if (!loginButton) throw new Error('Could not find login button');
        await loginButton.click();

        console.log('Waiting for login to process...');
        await randomDelay(5, 7);

        // التحقق من نجاح تسجيل الدخول
        const currentUrl = page.url();
        if (currentUrl.includes('checkpoint') || currentUrl.includes('login')) {
            console.log('Login might need additional verification or failed.');
        } else {
            console.log('Login appears successful!');
        }

        // 5. Navigate to a specific Facebook profile or page
        const targetAccount = 'zuck'; // يمكنك تغييره لأي حساب تريده
        console.log(`Navigating to target profile: @${targetAccount}...`);
        await page.goto(`https://www.facebook.com/${targetAccount}`, { waitUntil: 'domcontentloaded' });
        await randomDelay(5, 7);

        // 6. البحث عن أول منشور والنقر على زر التعليق
        console.log('Looking for the first post to comment on...');

        // البحث عن أي عنصر تفاعلي للمنشور الأول
        const commentButtonSelectors = [
            '[aria-label="Leave a comment"]',
            '[aria-label="ترك تعليق"]',
            'div[role="button"][aria-label*="comment" i]',
            'div[role="button"][aria-label*="تعليق"]',
            'div[data-visualcompletion="ignore-dynamic"] div[role="button"]:has-text("Comment")',
            'div[data-visualcompletion="ignore-dynamic"] div[role="button"]:has-text("تعليق")'
        ];

        let commentButton = null;
        for (const selector of commentButtonSelectors) {
            try {
                const buttons = await page.locator(selector).all();
                if (buttons.length > 0) {
                    commentButton = buttons[0];
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        if (!commentButton) {
            // محاولة بديلة: النقر على المنشور نفسه أولاً
            console.log('Trying alternative method: clicking on post first...');
            const postSelectors = ['div[role="article"]', 'div[data-pagelet*="FeedUnit"]'];
            for (const selector of postSelectors) {
                const posts = await page.locator(selector).all();
                if (posts.length > 0) {
                    //await posts[0].click();
                    await randomDelay(2, 3);
                    break;
                }
            }

            // البحث مرة أخرى عن زر التعليق
            for (const selector of commentButtonSelectors) {
                try {
                    const buttons = await page.locator(selector).all();
                    if (buttons.length > 0) {
                        commentButton = buttons[0];
                        break;
                    }
                } catch (e) {
                    continue;
                }
            }
        }

        if (commentButton) {
            await commentButton.click();
            await randomDelay(2, 3);
            console.log('Comment button clicked successfully!');
        } else {
            console.log('Could not find comment button. Trying to find comment box directly...');
        }

        // 7. البحث عن مربع التعليق وكتابة النص
        console.log('Looking for comment box...');
        const commentBoxSelectors = [
            'div[contenteditable="true"][role="textbox"]',
            'div[aria-label*="comment" i][contenteditable="true"]',
            'div[aria-label*="تعليق"][contenteditable="true"]',
            'div[role="textbox"][contenteditable="true"]',
            'div[data-lexical-editor="true"]',
            'form div[contenteditable="true"]'
        ];

        let commentBox = null;
        for (const selector of commentBoxSelectors) {
            try {
                const boxes = await page.locator(selector).all();
                for (const box of boxes) {
                    if (await box.isVisible()) {
                        commentBox = box;
                        break;
                    }
                }
                if (commentBox) break;
            } catch (e) {
                continue;
            }
        }

        if (commentBox) {
            console.log('Typing comment...');
            await commentBox.focus();
            await randomDelay(1, 2);

            // كتابة التعليق
            await commentBox.type('تعليق رائع! شكراً على المشاركة.', { delay: 100 });
            await randomDelay(2, 4);

            console.log('Comment typed successfully!');
        } else {
            console.log('Could not find comment box.');
            return;
        }

        // 8. إرسال التعليق
        console.log('Submitting comment...');
        // تجربة الضغط على Enter أولاً
        await page.keyboard.press('Enter');
        await randomDelay(1, 2);

        // البحث عن زر الإرسال كخطة بديلة
        const submitButtonSelectors = [
            'div[role="button"][aria-label*="Comment" i]',
            'div[role="button"]:has-text("Comment")',
            'div[role="button"]:has-text("تعليق")',
            'button[type="submit"]'
        ];

        for (const selector of submitButtonSelectors) {
            try {
                const button = await page.locator(selector).first();
                if (await button.isVisible()) {
                    await button.click();
                    console.log('Clicked submit button.');
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        console.log('Comment submitted successfully!');
        await randomDelay(4, 6);

    } catch (error) {
        console.error('An error occurred during script execution:');
        console.error(error);

        // حفظ لقطة شاشة للتشخيص
        try {
            await page.screenshot({ path: 'error-screenshot.png' });
            console.log('Error screenshot saved as error-screenshot.png');
        } catch (e) { }

    } finally {
        console.log('Closing browser gracefully...');
        await context.close();
        await browser.close();
        console.log('Script completed.');
    }
}

// Execute the test script
main();