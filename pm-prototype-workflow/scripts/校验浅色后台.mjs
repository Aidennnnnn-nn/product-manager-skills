/** 独立于原型自报契约，使用包内权威生成器逐字重建；任何手改结构、资源、脚本或样式均失败。 */
import {renderDocument} from './生成浅色后台原型.mjs';
export function checkLightDocument(html,required=false){
 const match=/<script id="light-admin-data" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
 if(!required&&!match&&!html.includes('data-ui-preset="light-admin"'))return [];
 if(!match)return ['浅色后台缺少结构化数据 light-admin-data'];
 try{const data=JSON.parse(match[1]);const expected=renderDocument(data);return html.replace(/\r\n/g,'\n').trim()===expected.trim()?[]:['浅色后台偏离标准生成结果；只修改业务 JSON，重新生成，不手改 HTML/CSS/JS/图标'];}catch(e){return ['浅色后台配置无效：'+e.message];}
}
