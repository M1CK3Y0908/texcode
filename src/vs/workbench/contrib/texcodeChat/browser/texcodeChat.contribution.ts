/*---------------------------------------------------------------------------------------------
 *  TexCode — The built-in AI panel for TexCode IDE.
 *  Registered in the AuxiliaryBar with its own status bar toggle.
 *--------------------------------------------------------------------------------------------*/

import * as nls from '../../../../nls.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
import { ViewPaneContainer } from '../../../browser/parts/views/viewPaneContainer.js';
import {
	Extensions as ViewExtensions,
	IViewContainersRegistry,
	IViewsRegistry,
	ViewContainerLocation,
} from '../../../common/views.js';
import { registerIcon } from '../../../../platform/theme/common/iconRegistry.js';
import { Codicon } from '../../../../base/common/codicons.js';
import { registerAction2, Action2 } from '../../../../platform/actions/common/actions.js';
import { KeyMod, KeyCode } from '../../../../base/common/keyCodes.js';
import { KeybindingWeight } from '../../../../platform/keybinding/common/keybindingsRegistry.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { IWorkbenchLayoutService, Parts } from '../../../services/layout/browser/layoutService.js';
import { IStatusbarService, StatusbarAlignment } from '../../../services/statusbar/browser/statusbar.js';
import { TexCodeChatViewPane } from './texcodeChatView.js';
import './texcodeChatService.js';

export const TEXCODE_CHAT_CONTAINER_ID = 'workbench.view.texcodeChat';
export const TEXCODE_CHAT_VIEW_ID = 'workbench.view.texcodeChat.main';

const texcodeChatIcon = registerIcon('texcode-chat-icon', Codicon.commentDiscussion, nls.localize('texcodeChatIcon', 'TexCode icon'));

const viewContainer = Registry.as<IViewContainersRegistry>(ViewExtensions.ViewContainersRegistry).registerViewContainer(
	{
		id: TEXCODE_CHAT_CONTAINER_ID,
		title: nls.localize2('texcode', 'TexCode'),
		icon: texcodeChatIcon,
		ctorDescriptor: new SyncDescriptor(ViewPaneContainer, [TEXCODE_CHAT_CONTAINER_ID, { mergeViewWithContainerWhenSingleView: true }]),
		hideIfEmpty: false,
		order: -100,
	},
	ViewContainerLocation.TexCode,
	{ isDefault: true, doNotRegisterOpenCommand: true }
);

Registry.as<IViewsRegistry>(ViewExtensions.ViewsRegistry).registerViews(
	[
		{
			id: TEXCODE_CHAT_VIEW_ID,
			name: nls.localize2('texcode', 'TexCode'),
			containerIcon: texcodeChatIcon,
			ctorDescriptor: new SyncDescriptor(TexCodeChatViewPane),
			canToggleVisibility: false,
			canMoveView: false,
			hideByDefault: false,
		},
	],
	viewContainer
);

// Cmd+Shift+I toggles the TexCode panel
registerAction2(class extends Action2 {
	constructor() {
		super({
			id: 'workbench.action.toggleTexCodeChat',
			title: nls.localize2('toggleTexCode', 'Toggle TexCode'),
			keybinding: {
				primary: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyI,
				weight: KeybindingWeight.WorkbenchContrib,
			},
			f1: true,
		});
	}
	async run(accessor: ServicesAccessor): Promise<void> {
		const layoutService = accessor.get(IWorkbenchLayoutService);
		layoutService.setPartHidden(layoutService.isVisible(Parts.TEXCODE_PART), Parts.TEXCODE_PART);
	}
});

// Status bar toggle icon (layout-sidebar-right)
registerAction2(class extends Action2 {
	constructor() {
		super({
			id: 'workbench.action.texcodeStatusBarToggle',
			title: nls.localize2('texcodeStatusBarToggle', 'Toggle TexCode'),
		});
	}
	async run(accessor: ServicesAccessor): Promise<void> {
		const layoutService = accessor.get(IWorkbenchLayoutService);
		const isVisible = layoutService.isVisible(Parts.TEXCODE_PART);
		layoutService.setPartHidden(isVisible, Parts.TEXCODE_PART);
	}
});

// Register the status bar entries on startup
import { IWorkbenchContribution, registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { IDisposable } from '../../../../base/common/lifecycle.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { ICodeEditorService } from '../../../../editor/browser/services/codeEditorService.js';
import { InlineEditController } from './inline/inlineEditController.js';
import { isCodeEditor } from '../../../../editor/browser/editorBrowser.js';
import { EditorContextKeys } from '../../../../editor/common/editorContextKeys.js';

class TexCodeStatusBarContribution implements IWorkbenchContribution {
	static readonly ID = 'texcode.statusbar';

	constructor(
		@IStatusbarService private readonly statusbarService: IStatusbarService,
		@IWorkbenchLayoutService private readonly layoutService: IWorkbenchLayoutService,
	) {
		// TexCode panel toggle (far right)
		const texcodeEntry = statusbarService.addEntry(
			{
				name: nls.localize('texcodeToggle', 'TexCode'),
				text: this._texcodeIcon(),
				ariaLabel: nls.localize('toggleTexCode', 'Toggle TexCode'),
				command: 'workbench.action.texcodeStatusBarToggle',
				tooltip: this._texcodeTooltip(),
			},
			'texcode.toggle',
			StatusbarAlignment.RIGHT,
			-1000
		);

		// Secondary sidebar toggle (next to TexCode, for Claude Code etc.)
		const auxEntry = statusbarService.addEntry(
			{
				name: nls.localize('auxToggle', 'Secondary Sidebar'),
				text: this._auxIcon(),
				ariaLabel: nls.localize('toggleAux', 'Toggle Secondary Sidebar'),
				command: 'workbench.action.toggleAuxiliaryBar',
				tooltip: this._auxTooltip(),
			},
			'texcode.aux.toggle',
			StatusbarAlignment.RIGHT,
			-999
		);

		// Update icons when visibility changes
		const update = () => {
			texcodeEntry.update({
				name: nls.localize('texcodeToggle', 'TexCode'),
				text: this._texcodeIcon(),
				ariaLabel: nls.localize('toggleTexCode', 'Toggle TexCode'),
				command: 'workbench.action.texcodeStatusBarToggle',
				tooltip: this._texcodeTooltip(),
			});
			auxEntry.update({
				name: nls.localize('auxToggle', 'Secondary Sidebar'),
				text: this._auxIcon(),
				ariaLabel: nls.localize('toggleAux', 'Toggle Secondary Sidebar'),
				command: 'workbench.action.toggleAuxiliaryBar',
				tooltip: this._auxTooltip(),
			});
		};

		// Listen for layout changes
		(layoutService as any).onDidChangePartVisibility?.(() => update());
		// Fallback: poll every 500ms (some layout changes don't fire events)
		const interval = setInterval(update, 500);
		(this as unknown as { dispose?: IDisposable }).dispose = { dispose: () => clearInterval(interval) } as IDisposable;
	}

	private _texcodeIcon(): string {
		return this.layoutService.isVisible(Parts.TEXCODE_PART)
			? '$(texcode-panel-open)'
			: '$(texcode-panel-closed)';
	}

	private _texcodeTooltip(): string {
		return this.layoutService.isVisible(Parts.TEXCODE_PART) ? 'Hide TexCode' : 'Show TexCode';
	}

	private _auxIcon(): string {
		return this.layoutService.isVisible(Parts.AUXILIARYBAR_PART)
			? '$(layout-sidebar-right)'
			: '$(layout-sidebar-right-off)';
	}

	private _auxTooltip(): string {
		return this.layoutService.isVisible(Parts.AUXILIARYBAR_PART) ? 'Hide Secondary Sidebar' : 'Show Secondary Sidebar';
	}
}

registerWorkbenchContribution2(TexCodeStatusBarContribution.ID, TexCodeStatusBarContribution, WorkbenchPhase.AfterRestored);

// Old Haiku-based inline completion — disabled in favor of TexCode Complete (texcodeComplete contribution)
// class TexCodeInlineCompletionContribution implements IWorkbenchContribution {
// 	static readonly ID = 'texcode.inlineCompletion';
// }
// registerWorkbenchContribution2(TexCodeInlineCompletionContribution.ID, TexCodeInlineCompletionContribution, WorkbenchPhase.AfterRestored);

// --- CMD+K Inline Edit ---

// One InlineEditController per editor, lazily created
const controllerMap = new WeakMap<object, InlineEditController>();

registerAction2(class extends Action2 {
	constructor() {
		super({
			id: 'texcode.inlineEdit.activate',
			title: nls.localize2('texcodeInlineEdit', 'TexCode: Inline Edit'),
			keybinding: {
				primary: KeyMod.CtrlCmd | KeyCode.KeyK,
				weight: KeybindingWeight.EditorContrib + 100,
				when: EditorContextKeys.editorTextFocus,
			},
			f1: true,
		});
	}
	async run(accessor: ServicesAccessor): Promise<void> {
		const codeEditorService = accessor.get(ICodeEditorService);
		const configService = accessor.get(IConfigurationService);
		const editor = codeEditorService.getFocusedCodeEditor();
		if (!editor || !isCodeEditor(editor)) {
			return;
		}

		let controller = controllerMap.get(editor);
		if (!controller) {
			controller = new InlineEditController(editor, configService);
			controllerMap.set(editor, controller);
			// Clean up when editor is disposed
			editor.onDidDispose(() => {
				controller?.dispose();
				controllerMap.delete(editor);
			});
		}

		controller.activate();
	}
});
