import React, { useEffect, useId, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  Bell,
  Bot,
  CircleCheck,
  Command,
  Globe2,
  House,
  LayoutGrid,
  Link2,
  Newspaper,
  PanelTop,
  SlidersHorizontal,
  Sparkles,
  Shirt,
  Timer,
  UserRound,
} from 'lucide-react';
import './design-tokens.css';
import './settings.css';

const sections = [
  ['home', 'Home', House],
  ['connections', 'Connections', Link2],
  ['ai', 'AI & Chat', Sparkles],
  ['apps', 'Apps', LayoutGrid],
  ['robo', 'Robo', Bot],
  ['wardrobe', 'Themes', Shirt],
  ['account', 'Account', UserRound],
  ['general', 'General', SlidersHorizontal],
  ['notifications', 'Notifications', Bell],
  ['island', 'Island', PanelTop],
  ['focus', 'Focus', Timer],
  ['news', 'News', Newspaper],
];
const appLabels = {
  codex: 'Coding agents',
  robo: 'Robo',
  music: 'Music',
  focus: 'Focus',
  modes: 'Modes',
  tray: 'File tray',
  clips: 'Clips',
  note: 'Notes',
  agenda: 'Agenda',
};
const providerNames = {
  codex: 'Codex',
  claude: 'Claude Code',
  openai: 'OpenAI API',
  gemini: 'Gemini',
};
const bridge = window.queueglowSettings;

function Group({ title, children }) {
  return (
    <section className="group">
      <h2>{title}</h2>
      <div className="group-body">{children}</div>
    </section>
  );
}

function Row({ title, description, children }) {
  return (
    <div className="setting-row">
      <div>
        <strong>{title}</strong>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ label, description, value, change, disabled }) {
  const id = useId();
  return (
    <label className="setting-row">
      <span>
        <strong id={id}>{label}</strong>
        {description && (
          <span id={id + '-description'} className="row-description">
            {description}
          </span>
        )}
      </span>
      <input
        className="switch"
        type="checkbox"
        aria-labelledby={id}
        aria-describedby={description ? id + '-description' : undefined}
        checked={value}
        onChange={(event) => change(event.target.checked)}
        disabled={disabled}
      />
    </label>
  );
}

function Select({ label, description, value, change, options, disabled }) {
  const id = useId();
  return (
    <label className="setting-row">
      <span>
        <strong id={id}>{label}</strong>
        {description && (
          <span id={id + '-description'} className="row-description">
            {description}
          </span>
        )}
      </span>
      <select
        aria-labelledby={id}
        aria-describedby={description ? id + '-description' : undefined}
        value={value}
        onChange={(event) => change(event.target.value)}
        disabled={disabled}
      >
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Range({ label, description, value, change, min = 0, max = 100, suffix = '%', disabled }) {
  const id = useId();
  return (
    <label className="setting-row range-row" htmlFor={id}>
      <span>
        <strong>{label}</strong>
        {description && <span className="row-description">{description}</span>}
      </span>
      <span className="range-control">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(event) => change(Number(event.target.value))}
          disabled={disabled}
        />
        <output htmlFor={id}>
          {value}
          {suffix}
        </output>
      </span>
    </label>
  );
}

function ColorField({ label, description, value, change }) {
  const id = useId();
  return (
    <label className="setting-row color-row" htmlFor={id}>
      <span>
        <strong>{label}</strong>
        {description && <span className="row-description">{description}</span>}
      </span>
      <input
        id={id}
        type="color"
        value={value}
        onChange={(event) => change(event.target.value)}
        aria-label={label}
      />
    </label>
  );
}

function NameField({ value, change }) {
  const [draft, setDraft] = useState(value || 'Robo');
  useEffect(() => setDraft(value || 'Robo'), [value]);
  return (
    <label className="setting-row">
      <span>
        <strong>Companion name</strong>
        <span className="row-description">Shown on the assistant page.</span>
      </span>
      <input
        className="inline-input"
        value={draft}
        maxLength={24}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => change(draft.trim() || 'Robo')}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        aria-label="Companion name"
      />
    </label>
  );
}

function WeatherCityField({ value, change, busy }) {
  const [draft, setDraft] = useState(value || '');
  useEffect(() => setDraft(value || ''), [value]);
  return (
    <form
      className="weather-city-field"
      onSubmit={(event) => {
        event.preventDefault();
        change(draft.trim());
      }}
    >
      <input
        aria-label="Weather location"
        placeholder="City, e.g. Amsterdam"
        value={draft}
        maxLength={80}
        onChange={(event) => setDraft(event.target.value)}
      />
      <button type="submit" disabled={busy || draft.trim() === (value || '')}>
        Save
      </button>
    </form>
  );
}

const homeWidgetChoices = [
  ['jobs', 'Work today'],
  ['music', 'Now playing'],
  ['focus', 'Focus timer'],
  ['weather', 'Weather'],
  ['agenda', 'Next event'],
];

function HomeWidgetChoices({ settings, run, busy }) {
  const selected = settings.homeWidgets || ['jobs', 'music', 'focus'];
  return (
    <Group title="Home widgets">
      <p className="settings-help">
        Choose what appears on Home. Weather uses your city with Open-Meteo; your location is sent
        only to look up the forecast.
      </p>
      {homeWidgetChoices.map(([id, label]) => (
        <Toggle
          key={id}
          label={label}
          value={selected.includes(id)}
          change={(enabled) =>
            run(() =>
              bridge.set(
                'homeWidgets',
                enabled ? [...selected, id] : selected.filter((widget) => widget !== id),
              ),
            )
          }
          disabled={busy || (!selected.includes(id) && selected.length >= 6)}
        />
      ))}
      {selected.includes('weather') && (
        <Row
          title="Weather location"
          description="Enter a city name. Forecasts refresh automatically while Home is open."
        >
          <WeatherCityField
            value={settings.weatherCity}
            busy={busy}
            change={(city) => run(() => bridge.set('weatherCity', city))}
          />
        </Row>
      )}
    </Group>
  );
}

function Home({ activity, connections, navigate, settings, run, busy }) {
  const [query, setQuery] = useState('');
  const linked = Object.values(connections).filter((value) => value === 'connected').length;
  const events = activity.events.filter((event) =>
    `${providerNames[event.provider] || 'Queueglow'} ${event.summary}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="summary-grid">
        <button onClick={() => navigate('connections')}>
          <Link2 />
          <strong>{linked} of 2</strong>
          <span>Agents connected</span>
        </button>
        <div>
          <Activity />
          <strong>{activity.jobs}</strong>
          <span>Recent sessions</span>
        </div>
        <div>
          <Bell />
          <strong>{activity.decisions}</strong>
          <span>Decisions waiting</span>
        </div>
      </div>
      <Group title="Recent activity">
        <input
          className="activity-search"
          type="search"
          aria-label="Search recent activity"
          placeholder="Search your activity"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {events.length ? (
          events.map((event) => (
            <div className="activity-row" key={event.id}>
              <span className={'activity-mark ' + event.kind} />
              <div>
                <strong>{providerNames[event.provider] || 'Queueglow'}</strong>
                <p>{event.summary}</p>
              </div>
              <time dateTime={event.occurred_at}>
                {new Date(event.occurred_at).toLocaleTimeString([], {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </time>
            </div>
          ))
        ) : (
          <p className="empty">
            {query
              ? 'No activity matches your search.'
              : 'Activity will appear here after an agent sends its first event.'}
          </p>
        )}
      </Group>
      <HomeWidgetChoices settings={settings} run={run} busy={busy} />
    </>
  );
}

function Connections({ connections, run }) {
  const statusLabels = {
    connected: 'Hooks installed',
    update: 'Reconnect to update hooks',
    disconnected: 'Disconnected',
    unavailable: 'Provider configuration unavailable',
    unsupported: 'Hooks currently require Windows',
    'remove-only': 'A Windows hook is still registered',
  };
  return (
    <Group title="Coding agents">
      {Object.entries(providerNames).map(([id, label]) => {
        const status = connections[id];
        if (status === 'unsupported')
          return <Row key={id} title={label} description={statusLabels[status]} />;
        if (status === 'remove-only')
          return (
            <Row key={id} title={label} description={statusLabels[status]}>
              <button onClick={() => run(() => bridge.hook(id, 'remove'))}>Disconnect</button>
            </Row>
          );
        return (
          <Row key={id} title={label} description={statusLabels[status]}>
            <div className="actions">
              {status === 'update' && (
                <button onClick={() => run(() => bridge.hook(id, 'remove'))}>Disconnect</button>
              )}
              <button
                className={status === 'connected' ? '' : 'accent'}
                disabled={status === 'unavailable'}
                onClick={() =>
                  run(() => bridge.hook(id, status === 'connected' ? 'remove' : 'connect'))
                }
              >
                {status === 'connected'
                  ? 'Disconnect'
                  : status === 'update'
                    ? 'Reconnect'
                    : 'Connect'}
              </button>
            </div>
          </Row>
        );
      })}
      {Object.values(connections).some((status) =>
        ['connected', 'disconnected', 'update'].includes(status),
      ) && (
        <p className="helper">
          Start a new agent session after connecting. Codex may prompt you to trust the installed
          hooks.
        </p>
      )}
    </Group>
  );
}

function AiSettings({ data, run }) {
  const available = data.robo;
  const connected = available.openai;
  return (
    <>
      <Group title="Choose a provider">
        <Select
          label="Robo answers with"
          value={data.settings.roboProvider}
          change={(value) => run(() => bridge.set('roboProvider', value))}
          options={[
            ['auto', 'Automatic'],
            ['codex', 'Codex CLI'],
            ['claude', 'Claude Code CLI'],
            ['openai', 'OpenAI API key'],
            ['gemini', 'Gemini API key'],
          ]}
        />
        <Row
          title="Codex CLI"
          description={
            available.codex
              ? 'Installed locally. Uses your existing Codex sign-in.'
              : 'CLI not found on this PC.'
          }
        >
          <span className={available.codex ? 'status connected' : 'status'}>
            {available.codex ? 'Installed' : 'Unavailable'}
          </span>
        </Row>
        <Row
          title="Claude Code CLI"
          description={
            available.claude
              ? 'Installed locally. Text questions use your existing Claude Code sign-in.'
              : 'CLI not found on this PC.'
          }
        >
          <span className={available.claude ? 'status connected' : 'status'}>
            {available.claude ? 'Installed' : 'Unavailable'}
          </span>
        </Row>
        <p className="helper">
          Current provider:{' '}
          {available.provider
            ? providerNames[available.provider] || 'OpenAI API'
            : 'none available'}
          . Robo asks only when you submit a question. Screen attachments work with Codex, OpenAI,
          or Gemini.
        </p>
      </Group>
      <Group title="Optional Gemini key">
        <Row title="Gemini" description="Use your Google AI Studio API key with Gemini Flash.">
          <span className={available.gemini ? 'status connected' : 'status'}>
            {available.gemini && <CircleCheck size={14} />}
            {available.gemini ? 'Key saved' : 'Key needed'}
          </span>
        </Row>
        <form
          className="entry-form"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const key = new FormData(form).get('gemini-api-key');
            run(() => bridge.roboKey(key, 'gemini')).then((saved) => {
              if (saved) form.reset();
            });
          }}
        >
          <label>
            Gemini API key
            <input
              name="gemini-api-key"
              required
              type="password"
              maxLength={300}
              autoComplete="off"
              placeholder="Enter API key"
            />
          </label>
          <button className="accent" type="submit">
            {available.gemini ? 'Replace key' : 'Save key'}
          </button>
          {available.gemini && (
            <button type="button" onClick={() => run(() => bridge.roboDisconnect('gemini'))}>
              Remove key
            </button>
          )}
        </form>
        <p className="helper">
          The key is encrypted on this PC. Robo sends your question and any screen attachment you
          select directly to Google. API usage follows your Google AI Studio account.
        </p>
      </Group>
      <Group title="Optional OpenAI key">
        <Row
          title="OpenAI"
          description="Optional fallback using the Responses API with GPT‑4.1 mini."
        >
          <span className={connected ? 'status connected' : 'status'}>
            {connected && <CircleCheck size={14} />}
            {connected ? 'Key saved' : 'Key needed'}
          </span>
        </Row>
        <form
          className="entry-form"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const key = new FormData(form).get('api-key');
            run(() => bridge.roboKey(key)).then((saved) => {
              if (saved) form.reset();
            });
          }}
        >
          <label>
            OpenAI API key
            <input
              name="api-key"
              required
              type="password"
              maxLength={300}
              autoComplete="off"
              placeholder="Enter API key"
            />
          </label>
          <button className="accent" type="submit">
            {connected ? 'Replace key' : 'Save key'}
          </button>
          {connected && (
            <button type="button" onClick={() => run(bridge.roboDisconnect)}>
              Remove key
            </button>
          )}
        </form>
        <p className="helper">
          The saved key uses your operating system’s credential storage. Robo sends your prompt and
          any screen attachment you select to OpenAI.
        </p>
      </Group>
    </>
  );
}

function Shortcut({ index, shortcut, run, chooseProgram }) {
  const [programPath, setProgramPath] = useState(shortcut?.path || '');
  const [type, setType] = useState(shortcut?.type || 'website');
  return (
    <form
      className="entry-form shortcut-form"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        run(() =>
          bridge.shortcut(
            index,
            type === 'program'
              ? { label: fields.get('label'), type, path: programPath }
              : { label: fields.get('label'), url: fields.get('url') },
          ),
        );
      }}
    >
      <label>
        Shortcut type
        <select value={type} onChange={(event) => setType(event.target.value)}>
          <option value="website">Website</option>
          <option value="program">Desktop app</option>
        </select>
      </label>
      <label>
        Shortcut {index + 1}
        <input
          name="label"
          required
          maxLength={32}
          defaultValue={shortcut?.label}
          placeholder="Label"
        />
      </label>
      {type === 'program' ? (
        <div className="shortcut-program">
          <label>
            Desktop app
            <input
              readOnly
              required={!programPath}
              value={programPath}
              placeholder="Choose an installed app shortcut"
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              const selected = await chooseProgram();
              if (selected) setProgramPath(selected);
            }}
          >
            Browse
          </button>
        </div>
      ) : (
        <label>
          Web address
          <input
            name="url"
            required
            type="url"
            maxLength={2048}
            defaultValue={shortcut?.url}
            placeholder="https://example.com"
          />
        </label>
      )}
      <button className="accent" type="submit">
        Save
      </button>
      {shortcut && (
        <button type="button" onClick={() => run(() => bridge.shortcut(index, null))}>
          Remove
        </button>
      )}
    </form>
  );
}

function Apps({ data, run, chooseProgram }) {
  return (
    <>
      <Group title="Custom shortcuts">
        <p className="helper">
          <Globe2 size={15} /> Add up to four websites or Desktop apps to the island’s apps list.
        </p>
        {data.settings.customShortcuts.map((shortcut, index) => (
          <Shortcut
            key={index + ':' + (shortcut?.label || '') + ':' + (shortcut?.url || '')}
            index={index}
            shortcut={shortcut}
            run={run}
            chooseProgram={chooseProgram}
          />
        ))}
      </Group>
      <Group title="Built-in apps">
        <div className="app-switches">
          {data.apps
            .filter((app) => app.id !== 'home')
            .map((app) => (
              <Toggle
                key={app.id}
                label={appLabels[app.id]}
                value={app.visible}
                change={(visible) => run(() => bridge.appVisible(app.id, visible))}
              />
            ))}
        </div>
      </Group>
    </>
  );
}

function Preferences({ section, data, run }) {
  const settings = data.settings;
  const toggle = (key, label, description, disabled) => (
    <Toggle
      label={label}
      description={description}
      value={settings[key]}
      disabled={disabled}
      change={(value) => run(() => bridge.set(key, value))}
    />
  );
  const select = (key, label, options, description, disabled) => (
    <Select
      label={label}
      description={description}
      value={settings[key]}
      options={options}
      disabled={disabled}
      change={(value) => run(() => bridge.set(key, value))}
    />
  );
  if (section === 'robo')
    return (
      <>
        <Group title="Identity">
          <NameField
            value={settings.roboName}
            change={(value) => run(() => bridge.set('roboName', value))}
          />
        </Group>
        <Group title="Appearance">
          {select('roboAppearance', 'Accent color', [
            ['cyan', 'Cyan'],
            ['violet', 'Violet'],
            ['mint', 'Mint'],
            ['amber', 'Amber'],
            ['rose', 'Rose'],
            ['blue', 'Blue'],
          ])}
        </Group>
        <Group title="Behavior">
          {toggle(
            'roboEyeTracking',
            'Follow nearby pointer',
            'Let the eyes glance toward your cursor.',
          )}
          {toggle(
            'roboBlinking',
            'Natural blinking',
            'Use a subtle periodic blink while Queueglow is open.',
          )}
          {toggle('roboDance', 'React to music', 'Add a small motion while music is playing.')}
          {select('roboSleepAfter', 'Rest after inactivity', [
            ['30', '30 seconds'],
            ['60', '1 minute'],
            ['120', '2 minutes'],
            ['never', 'Stay awake'],
          ])}
        </Group>
        <Group title="Screen context">
          {toggle(
            'roboScreenCapture',
            'Allow screen attachments',
            'You choose a screen or window before sending an attachment with a prompt.',
          )}
        </Group>
      </>
    );
  if (section === 'general')
    return (
      <>
        <Group title="Motion and performance">
          {select('animationSpeed', 'Island transition', [
            ['fast', 'Fast'],
            ['normal', 'Normal'],
          ])}
          {select(
            'performanceMode',
            'Pointer response',
            [
              ['automatic', 'Automatic'],
              ['light', 'Light'],
              ['smooth', 'Smooth'],
              ['max', 'Maximum'],
            ],
            'Controls how often the island updates Robo’s eye position.',
          )}
          {toggle(
            'appAnimations',
            'Interface animations',
            'Reduce motion to make the app feel calmer.',
          )}
        </Group>
        <Group title="Desktop">
          <Select
            label="Global island shortcut"
            description="Show or fold Queueglow from anywhere on your desktop."
            value={settings.globalHotkey}
            change={(value) => run(() => bridge.set('globalHotkey', value))}
            options={[
              ['Control+Alt+Q', 'Ctrl + Alt + Q'],
              ['Control+Alt+Space', 'Ctrl + Alt + Space'],
              ['Control+Shift+Q', 'Ctrl + Shift + Q'],
              ['disabled', 'Off'],
            ]}
          />
          <Toggle
            label="Launch at sign-in"
            value={data.launchOnLogin}
            disabled={!data.canLaunchOnLogin}
            description={
              data.canLaunchOnLogin
                ? 'Open Queueglow when you sign in.'
                : 'Available in the packaged app.'
            }
            change={(value) => run(() => bridge.login(value))}
          />
          {toggle('sound', 'Sounds', 'Play a sound with Queueglow’s desktop notifications.')}
          {toggle(
            'reduceMotion',
            'Reduce animations',
            'Open and fold the island without transition effects.',
          )}
        </Group>
        <Group title="Clipboard">
          {toggle(
            'clipboardEnabled',
            'Keep clipboard history',
            'Save copied text and links locally in Clips.',
          )}
        </Group>
      </>
    );
  if (section === 'wardrobe')
    return (
      <>
        <Group title="Island themes">
          {select('islandSkin', 'Island skin', [
            ['obsidian', 'Obsidian'],
            ['slate', 'Slate'],
            ['violet', 'Violet'],
            ['glass', 'Floating glass'],
            ['mint', 'Mint dusk'],
            ['rose', 'Rosewood'],
            ['sunset', 'Sunset'],
            ['wallpaper', 'Wallpaper colors'],
            ['custom', 'Custom color'],
          ])}
          {settings.islandSkin === 'custom' && (
            <ColorField
              label="Custom island color"
              description="Tint the island background with a color you choose."
              value={settings.customAccent}
              change={(value) => run(() => bridge.set('customAccent', value))}
            />
          )}
          {toggle(
            'wallpaperSync',
            'Sync with desktop wallpaper',
            'Sample the current wallpaper locally and tint the island. Refreshes every 10 minutes.',
          )}
        </Group>
      </>
    );
  if (section === 'account')
    return (
      <Group title="Local profile">
        <Row
          title="Queueglow Hub"
          description={`Independent desktop companion, version ${data.version}.`}
        />
        <Row title="License" description="MIT open-source license." />
      </Group>
    );
  if (section === 'news')
    return (
      <Group title="Preview updates">
        <Row
          title={`Queueglow Hub ${data.version}`}
          description="Compact island, quick controls, media playback, coding-agent activity, and a separate Settings window."
        />
        <Row
          title="Privacy defaults"
          description="Clipboard history and online lyrics are off until enabled. Agent questions are sent only when submitted."
        />
      </Group>
    );
  if (section === 'notifications') {
    const disabled = !data.notificationsAvailable;
    const muted = disabled || !settings.notifications;
    return (
      <>
        <Group title="Desktop banners">
          {toggle(
            'notifications',
            'Show notifications',
            disabled
              ? 'Desktop notifications are unavailable.'
              : 'Send agent alerts to Desktop notifications.',
            disabled,
          )}
          {select(
            'notificationPresentation',
            'Banner detail',
            [
              ['summary', 'Show event summaries'],
              ['private', 'Show title only'],
            ],
            null,
            muted,
          )}
        </Group>
        <Group title="Agent events">
          {toggle(
            'notifyApprovals',
            'Approval requests',
            'Alert when a decision is available in Queueglow.',
            muted,
          )}
          {toggle('notifyCompletion', 'Turn finished', null, muted)}
          {toggle('notifyErrors', 'Agent errors', null, muted)}
        </Group>
      </>
    );
  }
  if (section === 'island')
    return (
      <>
        <Group title="Appearance">
          {select('islandSize', 'Size', [
            ['compact', 'Compact'],
            ['standard', 'Standard'],
            ['large', 'Large'],
          ])}
          {select('islandStyle', 'Position', [
            ['attached', 'Attached to the top edge'],
            ['floating', 'Floating below the edge'],
          ])}
          {select('islandPosition', 'Horizontal placement', [
            ['center', 'Center'],
            ['left', 'Left side'],
            ['right', 'Right side'],
          ])}
          {select('islandMaterial', 'Surface', [
            ['black', 'Opaque'],
            ['glass', 'Frosted glass'],
          ])}
          <Range
            label="Transparency"
            description="0% is solid; higher values reveal more of your desktop."
            min={0}
            max={70}
            value={settings.islandTransparency}
            change={(value) => run(() => bridge.set('islandTransparency', value))}
            disabled={settings.islandMaterial !== 'glass'}
          />
          {toggle(
            'wallpaperSync',
            'Sync colors with wallpaper',
            'Sample your current desktop wallpaper locally and adapt the island tint.',
            'musicColor',
            'Tint with current album art',
            'Use this when the island surface is set to frosted glass.',
          )}
          {toggle(
            'systemIndicators',
            'Show Wi-Fi and Bluetooth',
            'Keep the system status shortcut in the top bar.',
          )}
          {select('restingIndicator', 'When folded', [
            ['eyes', 'Eyes'],
            ['dot', 'Dot'],
            ['none', 'No indicator'],
          ])}
        </Group>
        <Group title="Clock">
          {select('clockFormat', 'Time format', [
            ['12h', '12-hour'],
            ['24h', '24-hour'],
          ])}
          <Range
            label="Island clock size"
            description="Set the clock size in the top bar."
            min={14}
            max={28}
            value={settings.clockHeaderSize}
            suffix=" px"
            change={(value) => run(() => bridge.set('clockHeaderSize', value))}
          />
          <Range
            label="Home clock size"
            description="Choose its size; it scales down when island height is limited."
            min={64}
            max={176}
            value={settings.clockHomeSize}
            suffix=" px"
            change={(value) => run(() => bridge.set('clockHomeSize', value))}
          />
          {select('clockStyle', 'Clock typography', [
            ['digital', 'Digital mono'],
            ['rounded', 'Rounded'],
          ])}
          <ColorField
            label="Clock color"
            description="Choose the color for both clocks."
            value={settings.clockColor}
            change={(value) => run(() => bridge.set('clockColor', value))}
          />
          {toggle('clockLeadingZero', 'Pad the hour', 'Show 09:30 instead of 9:30.')}
          {toggle(
            'clockShowSeconds',
            'Show seconds',
            'Add seconds to the top clock and home clock.',
          )}
          {toggle('showDate', 'Show date', 'Show the weekday and date in the island header.')}
        </Group>
        <Group title="Behavior">
          {toggle(
            'islandAutoHide',
            'Hide when folded',
            'After the island folds, it fades away. Hover over its edge for a second to bring it back.',
          )}
          {select('islandExpansion', 'Open the island', [
            ['hover', 'Move pointer over it'],
            ['click', 'Click it'],
          ])}
          {toggle(
            'lyricsEnabled',
            'Synced lyrics',
            'Queueglow sends the current track title and artist to LRCLIB to find synced lyrics.',
          )}
          <Row
            title="Word-by-word highlight"
            description="This lyrics source provides line timestamps, not word timings."
          >
            <span className="status">Line sync available</span>
          </Row>
        </Group>
      </>
    );
  return (
    <Group title="Focus guard">
      {toggle(
        'focusGuard',
        'Quiet agent notifications during focus',
        'Pause completion and error banners while a focus timer runs. Approval requests can still appear.',
      )}
      <Row
        title="Website and app blocking"
        description="Blocking is unavailable in this version."
      />
    </Group>
  );
}

const descriptions = {
  home: 'Choose Home widgets and check recent activity.',
  connections: 'Connect the coding agents you use on this PC.',
  ai: 'Manage the account Robo uses to answer questions.',
  apps: 'Choose which apps and shortcuts are visible on the island.',
  robo: 'Adjust how Robo looks and handles screen context.',
  wardrobe: 'Choose an island theme and set a custom accent color.',
  account: 'See how this local preview stores its settings.',
  general: 'Set Queueglow’s desktop, animation, and clipboard preferences.',
  notifications: 'Choose which agent events can show a desktop banner.',
  island: 'Adjust the island’s appearance and behavior.',
  focus: 'Manage interruptions while a focus timer is running.',
  news: 'Read what is included in this Queueglow preview.',
};

function SettingsApp() {
  const heading = useRef(null);
  const [section, setSection] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('section');
    return sections.some(([id]) => id === requested) ? requested : 'home';
  });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const activeMutation = useRef(false);
  const title = sections.find(([id]) => id === section)[1];

  function navigate(next) {
    setSection(next);
    setError('');
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function run(action) {
    if (activeMutation.current) return false;
    activeMutation.current = true;
    setBusy(true);
    setError('');
    try {
      setData(await action());
      return true;
    } catch (failure) {
      setError(
        String(failure.message || failure)
          .split('Error: ')
          .at(-1),
      );
      return false;
    } finally {
      activeMutation.current = false;
      setBusy(false);
    }
  }

  async function chooseProgram() {
    if (activeMutation.current) return null;
    activeMutation.current = true;
    setBusy(true);
    setError('');
    try {
      return await bridge.pickShortcutProgram();
    } catch (failure) {
      setError(
        String(failure.message || failure)
          .split('Error: ')
          .at(-1),
      );
      return null;
    } finally {
      activeMutation.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    const refresh = () => {
      if (!activeMutation.current) run(bridge.state);
    };
    const stopNavigation = bridge.onNavigate((next) => {
      navigate(next);
      refresh();
    });
    const stopActivity = bridge.onActivity((activity) =>
      setData((current) => (current ? { ...current, activity } : current)),
    );
    window.addEventListener('focus', refresh);
    refresh();
    return () => {
      stopNavigation();
      stopActivity();
      window.removeEventListener('focus', refresh);
    };
  }, []);

  let content;
  if (data) {
    if (section === 'home')
      content = (
        <Home {...data} navigate={navigate} settings={data.settings} run={run} busy={busy} />
      );
    else if (section === 'connections')
      content = <Connections connections={data.connections} run={run} />;
    else if (section === 'ai') content = <AiSettings data={data} run={run} />;
    else if (section === 'apps')
      content = <Apps data={data} run={run} chooseProgram={chooseProgram} />;
    else content = <Preferences section={section} data={data} run={run} />;
  }

  return (
    <div className="settings-shell">
      <aside className="sidebar">
        <div className="brand">
          <span>
            <Command size={19} />
          </span>
          <div>
            <strong>Queueglow</strong>
            <small>Settings</small>
          </div>
        </div>
        <nav aria-label="Settings">
          {sections.map(([id, label, Icon]) => (
            <button
              key={id}
              aria-current={id === section ? 'page' : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <div className="content" key={section}>
          <header>
            <h1 ref={heading} tabIndex={-1}>
              {title}
            </h1>
            <p>{descriptions[section]}</p>
          </header>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {data ? (
            <fieldset disabled={busy} aria-busy={busy}>
              {content}
            </fieldset>
          ) : (
            !error && (
              <p className="empty" role="status">
                Loading settings…
              </p>
            )
          )}
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<SettingsApp />);
