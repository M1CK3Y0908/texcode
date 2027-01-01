/*---------------------------------------------------------------------------------------------
 *  TexCode Complete — Registers the FIM inline-completion provider.
 *--------------------------------------------------------------------------------------------*/

import { IWorkbenchContribution, registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { ILanguageFeaturesService } from '../../../../editor/common/services/languageFeatures.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { TexCodeCompleteProvider } from './texcodeCompleteProvider.js';
import { resolveServerEndpoint, serverHttpUrl } from '../../texcodeChat/browser/localServer.js';

class TexCodeCompleteContribution implements IWorkbenchContribution {
	static readonly ID = 'texcode.complete';

	constructor(
		@ILanguageFeaturesService languageFeaturesService: ILanguageFeaturesService,
		@IConfigurationService configurationService: IConfigurationService,
	) {
		// Defaults to the agent server the app runs locally; an explicit
		// setting points completions somewhere else. Registration waits for
		// the port to be known, but the URL is re-read per request so a server
		// restart doesn't strand the provider on a dead port.
		const resolveUrl = () => serverHttpUrl(configurationService.getValue<string>('texcode.complete.serverUrl'));
		void resolveServerEndpoint().then(() => {
			const provider = new TexCodeCompleteProvider(resolveUrl);
			languageFeaturesService.inlineCompletionsProvider.register('*', provider);
		});
	}
}

registerWorkbenchContribution2(TexCodeCompleteContribution.ID, TexCodeCompleteContribution, WorkbenchPhase.AfterRestored);
