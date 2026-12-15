/**
 * Episode 0 Voice Profiles & Line-ID Delivery Overrides (owned by Stage 2b VOICE-DIRECTOR).
 */

import {
  VP_BOONE,
  VP_FRAISER,
  VP_HALE,
  VP_HAMMOND,
  VP_MERCER,
  VP_STERLING,
} from '../../cast/voice-profiles.ts';
import {
  computeTtsCacheKey,
  type DialogueLineSpec,
  type VoiceProfileSpec,
} from '../../schema/manifest.ts';
import { ep00LineBackdropOverrides } from './assets.ts';

export const ep00VoiceProfiles: Record<string, VoiceProfileSpec> = {
  vp_mercer: VP_MERCER,
  vp_hammond: VP_HAMMOND,
  vp_sterling: VP_STERLING,
  vp_hale: VP_HALE,
  vp_boone: VP_BOONE,
  vp_fraiser: VP_FRAISER,
};

export interface Ep00VoiceLineOverride {
  toneInstruction?: string;
  audioEffect?: DialogueLineSpec['audioEffect'];
  pacingMode?: DialogueLineSpec['pacingMode'];
  curatedAudioSha256?: string;
}

export const ep00VoiceLineOverrides: Record<string, Ep00VoiceLineOverride> = {
  ep00_l001: {
    audioEffect: 'sgc_intercom',
    curatedAudioSha256: 'e40b0878f51894fe90dd0385e3b4d02b52f03a047d37b4d2bb2625f6eac217da',
  },
  ep00_l002: {
    audioEffect: 'sgc_intercom',
    curatedAudioSha256: 'd9fa1a37590782ae3c9ad8020b9a2dcd4d52452bcc6ffe5d0087f53cf80df1cd',
  },
  ep00_l004: { curatedAudioSha256: '526d3f0798a0225e975370a015072473f1aaa2743bde1af9820b0e62c3045215' },
  ep00_l005: { curatedAudioSha256: 'd4c23d40dc02e2e92cae2f1f3988d789bea17ed7fda6df0e5861ac018f980b24' },
  ep00_l006: { curatedAudioSha256: 'f419c061c0a714cddeddeeb422a041544d8955a1ce4db42f40cc438f41b0045d' },
  ep00_l007: { curatedAudioSha256: '8f30f66fa7d48466e7321555aadb785274b6032d3b7e3e52056fcb0c55d1ebbc' },
  ep00_l013: { curatedAudioSha256: '508c4375ed5079507148a8a37c712d6ba040489c55e86cc6cfb98df2fb20c5f5' },
  ep00_l014: { curatedAudioSha256: '32a9cd02dca2492098507c8c92516dffd52fb2907674a5ec0ac0ea91c4bcf376' },
  ep00_l015: { curatedAudioSha256: '16c2850bafe0a7ca8735b8c49472e40cef52745aff06ae9f9ad06171ee0e5204' },
  ep00_l016: { curatedAudioSha256: 'f6deff001f81b6a303987dd2d25c9d6b5e5531ec83a474d4d6a5f79223d896e5' },
  ep00_l022: { curatedAudioSha256: 'f95434b345a9ecd4b1cda9b0a11d702131f08caef8a35b14a98704d3a88cffb9' },
  ep00_l023: { curatedAudioSha256: '7938f896f8eb980f31d3f6d959030ea98593aebd60a755adcc973a6f1335c269' },
  ep00_l024: { curatedAudioSha256: '6a34b06c7a154ede723fa297f688cc8d65fbc2311b029749790d2a13bf0ff39d' },
  ep00_l030: { curatedAudioSha256: '41df72450271a906f5cb008c43603ce9a0f748ac1ff865add5f1b5df1d73a375' },
  ep00_l031: { curatedAudioSha256: '6911be34e6f40aa000f09a15344120489ba5d08ebb673656c2eaf08f2826c978' },
  ep00_l032: { curatedAudioSha256: 'c25959f7ad92ae655cea3ae11cdbf471a7459d4f34fbd8b57ffc073c51a3bcb8' },
  ep00_l033: { curatedAudioSha256: 'da356da772b43ec26a35838f78871bffe27c81a47a438c096971ae221bbb68f7' },
  ep00_l034: { curatedAudioSha256: '615f6e03a69abb433db34035ef3200acb394a408437300e4c402957c3bb92de4' },
  ep00_l035: {
    pacingMode: 'reflective',
    curatedAudioSha256: 'c40a184f83a36a59507556813e53e438729b2418924b8e7a683a40ccfeba5dd9',
  },
  ep00_l036: {
    pacingMode: 'reflective',
    curatedAudioSha256: 'ed94e03fe5c671862f0a1cac96abf86877b5e04c66ed1bfb4f2b9a2620f37cb1',
  },
  ep00_l037: { curatedAudioSha256: 'c5b31f8b2a10c13dfc3515720578a4f23f4f9364d2a245aff189823246d5a3fc' },
  ep00_l038: { curatedAudioSha256: 'c0a257bc2b51831f973d6e61f72618aed856073f6de9be6f850ce42b45a18509' },
  ep00_l039: { curatedAudioSha256: 'e2fdb3462f69a28fdd6aa07814e4c4a9cc096585d9c8832a1309f1204342f4c4' },
  ep00_l040: { curatedAudioSha256: 'd278f78065b43bd2061017cd85d38e606edae475613eb6a5517bff3123933406' },
  ep00_l041: { curatedAudioSha256: 'b07cbf7c6a1e573a018e5c32a5501494ce4a1d4abebdade88762eb3deef62bf2' },
  ep00_l042: { curatedAudioSha256: 'f5feafbdc0441fa3f5e5396e4dfdd8ca0e450e9b83964ac923ba8691bf60246c' },
  ep00_l043: { curatedAudioSha256: 'd613a11c9948988b0c81944d16ab238d2dca8284f0c788dc9d506016f2542b54' },
  ep00_l044: { curatedAudioSha256: '386b93b6e52b8fd903e63339cbf8586c795fdc4c17fe926b0c74bbd24c94d843' },
  ep00_l045: { curatedAudioSha256: 'e405255898950f145a1f07739186e7ac0948be3e969da9b14544b0502a77a7f8' },
  ep00_l046: { curatedAudioSha256: '72a78bc2ab15d74dda44a5f4be14124d4ade3bbca93c7c2d3af2ac8de2681126' },
  ep00_l047: { curatedAudioSha256: '0332b65fc69f6ebd9110c230d2f098ce9b11195279dfe6e770e14baf99a5df99' },
  ep00_l048: { curatedAudioSha256: 'd5e24e7b464a0e7c98121caddcc567d903ed8e38a2a0f4da1dab99c6dc4895a1' },
  ep00_l049: { curatedAudioSha256: 'e79151d82dddd632c0f6d81910e352bfc95d8353eebe6b40fc9d13adcb403aef' },
  ep00_l050: { curatedAudioSha256: '81d326f9ab232e158bdbebf6d4dbde88fe9ca7855c6ec9fe59d02aa1fcf6ff26' },
  ep00_l051: { curatedAudioSha256: '9b1deddcf1d691194351c50054f2b46745e4bdf81aa070b39b91ab58179eba31' },
  ep00_l052: {
    pacingMode: 'reflective',
    curatedAudioSha256: '97be7165e652c155cbf8e452a86d3325f55e4354af4db3de10420884fdce4799',
  },
  ep00_l053: { curatedAudioSha256: 'e4b7ec1d6bc98ce73d1973669d345d98b45c045ec81cf58038cdf1bb105eaef8' },
  ep00_l054: { curatedAudioSha256: 'ccd805d1b2cef3b92314ccc321e54789d4348b6ef164af3418e48ade752809e5' },
  ep00_l055: { curatedAudioSha256: '7c8f527780aa351d335287e7a55bbd9ef5d295645c65ec0b0a637577290cda40' },
  ep00_l056: { curatedAudioSha256: 'cced8a71947805308f4d170441c5cfb7e55fff4b27690761c13d196cc7796c3a' },
  ep00_l057: { curatedAudioSha256: 'fb54f12aef398c1f5b94557d7ffd5112603478b98f2d352e490f392389884ba4' },
  ep00_l058: {
    pacingMode: 'reflective',
    curatedAudioSha256: '96c2818c600e79a2e4bc184a01c9b7c18f894371875d20dad37172ff98e365d7',
  },
  ep00_l059: { curatedAudioSha256: '1cbe582c3951e82c55f880a6ec77cb14c6dbbf3e4cf46bbd456429d1cc6a87c5' },
  ep00_l060: { curatedAudioSha256: '65a917d40779e726cdd3ee939df95de3abbf37097c8853c010f6ddc666e4fcfe' },
  ep00_l061: {
    pacingMode: 'high_octane',
    curatedAudioSha256: 'a17d820585b5f77a1670cb889c36fa56c91360742106a7c1272fdda25bdaf1db',
  },
  ep00_l062: {
    pacingMode: 'reflective',
    curatedAudioSha256: '60db56e834c6de17ca102e472018239b3ece60cc836eb723849b2c86d8106a8f',
  },
  ep00_l063: { curatedAudioSha256: '6a961f9d3bb253415cca4c2f7152e87319635e72d0a2736b56096937205efbc6' },
  ep00_l064: { curatedAudioSha256: 'de4fa0fc629b8bc2be93aaa0231039abc444da9b0c549f961cb5efae79d8f92d' },
  ep00_l065: { curatedAudioSha256: 'dc336962d5242856484306fb762da94fb228425503978732a95b4f6abd07a1e3' },
  ep00_l066: { curatedAudioSha256: 'bf99b814e816600f6643ac22c5f94502e16a633f2eb18411d74256618900c409' },
  ep00_l067: { curatedAudioSha256: '22cdcb803070524495fc0103d3d2a901522c380762927610328fea315b9e8d3a' },
  ep00_l068: { curatedAudioSha256: '272f60e164359acdc5e1520d77cde8a048084ceed2da873c1e9f17e67e01ed3f' },
  ep00_l069: { curatedAudioSha256: 'c1efaff2547c2ef95c548f6173665642453d5b643622ee88dc296ca7ffe508a5' },
  ep00_l070: { curatedAudioSha256: '4f59ede9ad31ac8aebd2f76ecc1dfa6bff99d35b1638812d0c23dfe3d9756bbc' },
  ep00_l071: { curatedAudioSha256: 'c671ea9d82948eb1ac8703bdcd8ac0e59793d58591efa976bd990120a7d03b2f' },
  ep00_l072: { curatedAudioSha256: '387440ab46a87f181c9aece7c099a0697c000b91277c4477f2aa89533ae7d963' },
  ep00_l073: { curatedAudioSha256: 'ff249d2fd60cfece3bed65e71417c8e32ceab1679a0e30ca99ad2003ed75900c' },
  ep00_l074: { curatedAudioSha256: '25f993452876f7d861871fad7260706e4775d33ed63276836489e110f50a4edd' },
};

export function ep00Line(
  id: string,
  voiceProfile: string,
  speakerName: string,
  text: string,
  defaultToneInstruction: string,
): DialogueLineSpec {
  const voiceOverride = ep00VoiceLineOverrides[id];
  const assetOverride = ep00LineBackdropOverrides[id];
  const toneInstruction = voiceOverride?.toneInstruction ?? defaultToneInstruction;
  const audioEffect = voiceOverride?.audioEffect;
  const backdropId = assetOverride?.backdropId;
  const backdropFlip = assetOverride?.backdropFlip;
  const pacingMode = voiceOverride?.pacingMode;
  const curatedAudioSha256 = voiceOverride?.curatedAudioSha256;

  return {
    id,
    voiceProfile,
    speakerName,
    text,
    toneInstruction,
    ttsCacheKey: computeTtsCacheKey(voiceProfile, text, toneInstruction, audioEffect),
    ...(audioEffect !== undefined ? { audioEffect } : {}),
    ...(backdropId !== undefined ? { backdropId } : {}),
    ...(backdropFlip !== undefined ? { backdropFlip } : {}),
    ...(pacingMode !== undefined ? { pacingMode } : {}),
    ...(curatedAudioSha256 !== undefined ? { curatedAudioSha256 } : {}),
  };
}
