const {test,expect}=require("@playwright/test");
const {pathToFileURL}=require("node:url");
const {join}=require("node:path");
const app=pathToFileURL(join(__dirname,"index.html")).href;
test.use({viewport:{width:375,height:812},isMobile:true,hasTouch:true,
 launchOptions:{executablePath:process.env.CLASSROOM_CHROME||undefined}});
test("touch placement, Thaana, search and portable MERIDIA",async ({page,browser})=>{
 await page.goto(app+"#academy/monitoring/0");
 await expect(page.getByRole("heading",{name:"Readiness check"})).toBeVisible();
 await page.getByText("Open Reference Index",{exact:true}).tap();
 await page.locator("#academy-query").fill("5.69");
 await expect(page.locator("mark").first()).toHaveText("5.69");
 await expect(page.getByText("IAEA Official Reference",{exact:true}).first()).toBeVisible();
 await page.goto(app+"#academy/game/site");
 await page.locator('[data-site-pick="0"]').tap();
 await page.locator('[data-site-drop="West yard"]').tap();
 await expect(page.locator('[data-site-place="0"]')).toHaveValue("West yard");
 await page.goto(app+"#academy/game/press");
 const dv=page.locator('[data-academy-output="press-dhivehi"]');
 await dv.fill("ދިވެހި");
 await expect(dv).toHaveAttribute("dir","rtl");
 await page.goto(app+"#academy/game/meridia");
 await page.locator("#solo-role").selectOption("Medical / Reception Lead");
 for(let i=0;i<5;i++)await page.locator('[data-academy-output="meridia-0-reason-'+i+'"]').fill("ދިވެހި · Evidence and uncertainty "+i);
 await page.getByText("Commit decision",{exact:true}).tap();
 await page.getByText("Receive next inject",{exact:true}).tap();
 await expect(page.getByText("Carry-over issue",{exact:true})).toBeVisible();
 await page.goto(app+"#academy/progress");
 for(const format of ["JSON","Markdown"]){
  const download=page.waitForEvent("download");
  await page.getByText("Export "+format,{exact:true}).tap();
  const file=await (await download).path();
  const other=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true});
  try{
   const restored=await other.newPage();
   await restored.goto(app+"#academy/progress");
   await restored.locator("#academy-import").setInputFiles({
    name:format==="JSON"?"progress.json":"progress.md",mimeType:"text/plain",buffer:require("node:fs").readFileSync(file)
   });
   await expect(restored.locator("#academy-status")).toHaveText("Progress imported.");
   await restored.goto(app+"#academy/game/meridia");
   await expect(restored.locator("#solo-role")).toHaveValue("Medical / Reception Lead");
   await expect(restored.getByText("Carry-over issue",{exact:true})).toBeVisible();
   await restored.getByText("Decision log",{exact:true}).tap();
   await expect(restored.getByText(/ދިވެހި · Evidence and uncertainty 0/)).toBeVisible();
   expect(await restored.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  }finally{await other.close();}
 }
});
