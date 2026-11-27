"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.getInitialValue = getInitialValue;
exports.getMdnUrl = getMdnUrl;
exports.buildHoverText = buildHoverText;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const InitialValues = __importStar(require("./properties.json"));
const propertyValues = InitialValues;
function activate(context) {
    const initialValuesHoverProvider = {
        provideHover(doc, pos) {
            const range = doc.getWordRangeAtPosition(pos, /[a-z-][\w-]*/i);
            if (range === undefined) {
                return;
            }
            const propertyName = doc.getText(range).toLowerCase();
            if (propertyName.startsWith('--') || !/^\s*:/.test(doc.lineAt(pos).text.slice(range.end.character))) {
                return;
            }
            const initialValue = getInitialValue(propertyName);
            const mdnUrl = getMdnUrl(propertyName);
            if (initialValue === undefined) {
                return;
            }
            return new vscode.Hover(buildHoverText(initialValue, mdnUrl));
        }
    };
    let disposable = vscode.languages.registerHoverProvider([
        { scheme: 'file', language: 'css' },
        { scheme: 'file', language: 'less' },
        { scheme: 'file', language: 'sass' },
        { scheme: 'file', language: 'scss' }
    ], initialValuesHoverProvider);
    context.subscriptions.push(disposable);
}
function getInitialValue(word) {
    return propertyValues[word]?.initial;
}
function getMdnUrl(word) {
    return propertyValues[word]?.mdn_url;
}
function buildHoverText(initialValue, mdnUrl) {
    let value = '';
    if (Array.isArray(initialValue)) {
        const properties = initialValue.flatMap(item => {
            const initial = propertyValues[item]?.initial;
            return initial === undefined
                ? []
                : [`- ${item}: \`${Array.isArray(initial) ? initial.join(', ') : initial}\``];
        });
        value = `
Initial value for each properties:

${properties.join('\n')}
`;
    }
    else {
        value = `Initial value: \`${initialValue}\``;
    }
    if (mdnUrl) {
        value += `\n\n[Read more on MDN](${mdnUrl})`;
    }
    const markdown = new vscode.MarkdownString(value);
    markdown.supportHtml = false;
    return markdown;
}
function deactivate() { }
//# sourceMappingURL=extension.js.map