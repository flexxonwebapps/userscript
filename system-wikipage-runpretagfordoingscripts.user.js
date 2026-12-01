// ==UserScript==
// @name         Acumatica Live - [Dashboard]: Run Wiki Widget Scripts
// @namespace    https://github.com/flexxonwebapps
// @version      26.1130.8
// @description  Dashboard addon functions for capturing script-text in PRE elements and run it as expected.
// @author       You
// @match        https://flexxonlive.go.akamai-access.com/FlexxonLive/*
// @updateURL    https://raw.githubusercontent.com/flexxonwebapps/userscript/main/system-wikipage-runpretagfordoingscripts.user.js
// @downloadURL  https://raw.githubusercontent.com/flexxonwebapps/userscript/main/system-wikipage-runpretagfordoingscripts.user.js
// @icon         https://www.flexxon.com/wp-content/uploads/2021/04/cropped-Favicon-1-1.ico
// @grant        none
// ==/UserScript==

//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
(function() {
    'use strict';
	
	const reqWikiPageByDashboardID = [
		'DB000071',  //2d barcoding Apps
		'DB000094',  //Sales Dashboard
		'DB000111',  //CS Dashboard
		'DB000109',  //Pipeline Analysis (& Ratio)
		'DB000108',  //PipeLine CRM (Stage)
		'DB000102',  //Logistic Info Sharing
		'DB000103',  //Guideline Docs
		'DB000099',  //Process & Flow Guides (Sharing Links/Docs) + Online Tools/Apps
		'DB000069',  //Logistic courier accounts info
		'DB000096'   //Date-Code Generator
	];
	
	if(reqWikiPageByDashboardID instanceof Array){
		const reqMainElmClass = 'acumaticadashboard-wikipageframe';
		const reqPreScriptElmClass = 'wikipostedscriptingtags';

		const d = document, screenTimer = setInterval(function(){
			if(typeof __screenID != 'undefined'){
				var sID = __screenID.replace(/\./g,'').toString();
				if(sID){
					if(reqWikiPageByDashboardID.indexOf(sID)==-1){
						clearInterval(screenTimer);
					} else {
						const statusAttr = 'data-status', doneMarker = 'script-loadingdone', ccAttr = 'status-loadcounter';
						const reqWikiElms = d.querySelectorAll('div.'+reqMainElmClass+':not(['+statusAttr+'="'+doneMarker+'"])');
						reqWikiElms.forEach(function(wkElm){
							if(wkElm.getAttribute(statusAttr)==doneMarker) return;
							let thisLoadCC = parseInt(wkElm.getAttribute(ccAttr))||0;
							console.log('UserJS[ScriptCat]:: New Wiki for Pre-Script found! ~ ', wkElm);
							const wikiPN = wkElm.parentNode;
							const reTextareaTags = wikiPN.querySelectorAll('textarea.'+reqPreScriptElmClass);
							reTextareaTags.forEach(function(textareaTag){
								if(textareaTag.getAttribute(statusAttr)==doneMarker) return;
								try {
									const nJS = d.createElement("SCRIPT");
									nJS.textContent = textareaTag.value.trim();
									d.body.appendChild(nJS);
									nJS.remove();
									textareaTag.setAttribute(statusAttr, doneMarker);
									thisLoadCC++;
									console.log('UserJS[ScriptCat]:: New textarea script added !! ~ ', textareaTag);
								} catch (err) {
									console.error("Error running post script:", err);
								}
							});
							wkElm.setAttribute(ccAttr,thisLoadCC);
							if(thisLoadCC===reTextareaTags.length){
								wkElm.setAttribute(statusAttr, doneMarker);
								console.log('UserJS[ScriptCat]:: Wiki Widget (id="'+(wkElm.id||'?')+'") has been completely loaded with its Textarea Pre-Scripts!');
							}
							if(thisLoadCC > reTextareaTags.length) console.warn('UserJS[ScriptCat]:: Loading over required element(s)!!!');
						});
					}
				}
			}
		},1200);
	}
})();
