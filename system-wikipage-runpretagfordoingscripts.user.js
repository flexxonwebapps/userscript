// ==UserScript==
// @name         Acumatica Live - [Dashboard]: Run Wiki Widget Scripts
// @namespace    https://github.com/flexxonwebapps
// @version      26.1130.2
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
	
	const reqWikiPageByDashboardID = ['DB000102'];
	
	if(reqWikiPageByDashboardID instanceof Array){
		const reqMainElmClass = 'acumaticadashboard-wikipageframe';
		const reqPreScriptElmClass = 'wikipostedscriptingtags';
	
		function decodeHtmlEntities(x){
			if(typeof x !== "string" || !x.includes("&")) return x ?? "";
			const xArea = document.createElement("textarea");
			xArea.innerHTML = x; return xArea.value;
		}
		
		const d = document;
		const screenTimer = setInterval(function(){
			if(typeof __screenID != 'undefined'){
				screenTimer=null;
				var sID = __screenID.replace(/\./g,'').toString();
				if(sID){
					if(reqWikiPageByDashboardID.indexOf(sID)==-1){
						clearInterval(screenTimer);
					} else {
						const statusAttr = 'data-status', doneMarker = 'script-loadingdone';
						const reqWikiElms = d.querySelectorAll('div.'+reqMainElmClass+':not(['+statusAttr+'="'+doneMarker+'"]');
						reqWikiElms.forEach(function(wkElm){
							if(wkElm.getAttribute(statusAttr)==doneMarker) return;
							const wikiPN = wkElm.parentNode;
							const reqPreScriptTags = wikiPN.querySelectorAll('pre.'+reqPreScriptElmClass);
							reqPreScriptTags.forEach(function(preScriptTag){
								const scriptText = decodeHtmlEntities(preScriptTag.innerHTML);
								try {
									var nScript = d.createElement('SCRIPT');
									nScript.textContent = pre.textContent;
									d.body.appendChild(script);
									wkElm.setAttribute(statusAttr, doneMarker);
								} catch (err) {
									console.error('WikiJS:: Error during Running PRE Tag-Script: "' err);
								}
							});
						});
					}
				}
			}
		},1200);
	}
})();
