/*
 * Blok kopiëren en plakken tussen Replicator-velden, ook naar een andere pagina
 * of een ander tabblad.
 *
 * Statamic geeft een actie op een set alleen de waarden van die set mee, niet
 * de meta en niet het veld waar de set in staat. Beide zijn nodig om een set
 * elders compleet neer te zetten. Daarom houdt een onzichtbare veldactie bij
 * welke Replicator-velden op de pagina staan; de set-acties zoeken daarin het
 * veld op waar hun set bij hoort.
 */
(() => {
    const STORAGE_KEY = 'digisoul-block-clipboard';
    const TTL = 60 * 60 * 1000;

    const state = window.Vue.reactive({ item: null });

    const load = () => {
        try {
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
            state.item = stored && stored.expiresAt > Date.now() ? stored : null;
        } catch (e) {
            state.item = null;
        }
    };

    const read = () => {
        if (state.item && state.item.expiresAt <= Date.now()) {
            localStorage.removeItem(STORAGE_KEY);
            state.item = null;
        }

        return state.item;
    };

    const write = (item) => {
        const stored = { ...item, expiresAt: Date.now() + TTL };

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
        } catch (e) {
            // Volle of geblokkeerde opslag: plakken werkt dan alleen op deze pagina.
        }

        state.item = stored;
    };

    load();

    // Een kopie in een ander tabblad is hier meteen te plakken.
    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) load();
    });

    const clone = (value) => (value === undefined ? null : JSON.parse(JSON.stringify(value)));

    const fields = new Set();

    const track = (vm) => {
        fields.forEach((field) => field.$.isUnmounted && fields.delete(field));
        fields.add(vm);
    };

    const fieldOf = (setId) => [...fields].find((field) => {
        return !field.$.isUnmounted && (field.value || []).some((set) => set._id === setId);
    });

    // Een blok past alleen in een veld dat hetzelfde bloktype met dezelfde velden kent.
    const signature = (setConfig) => JSON.stringify(setConfig.fields || []);

    const fits = (field, item) => {
        const setConfig = field.setConfig(item.type);

        return setConfig.handle === item.type && signature(setConfig) === item.signature;
    };

    const copy = (values) => {
        const field = fieldOf(values._id);

        if (!field) {
            Statamic.$toast.error(__('This block could not be copied.'));
            return;
        }

        const setConfig = field.setConfig(values.type);

        write({
            type: values.type,
            display: setConfig.display || values.type,
            signature: signature(setConfig),
            values: clone(values),
            meta: clone(field.meta.existing?.[values._id]),
        });

        Statamic.$toast.success(__('Block copied. Open the page you want it on and choose "Paste Block".'));
    };

    const paste = async (field, index) => {
        const item = read();

        if (!item) {
            Statamic.$toast.error(__('There is no copied block anymore. Copy the block again.'));
            return;
        }

        if (!fits(field, item)) {
            Statamic.$toast.error(__('The copied block (:block) cannot be used in this field.', { block: __(item.display) }));
            return;
        }

        if (!field.canAddSet) {
            Statamic.$toast.error(__('This field has reached its maximum number of blocks.'));
            return;
        }

        const sourceMeta = item.meta ?? (await field.fetchSet(item.type)).new;

        // Dezelfde route als "Set dupliceren": nieuwe id's voor het blok en alles wat erin genest is.
        const { values, meta } = field.duplicateValues(item.values, sourceMeta);
        const sets = field.value || [];

        field.updateSetMeta(values._id, meta);
        field.update([...sets.slice(0, index), values, ...sets.slice(index)]);
        field.expandSet(values._id);

        Statamic.$toast.success(__('Block pasted. Save the page to keep it.'));
    };

    Statamic.booting(() => {
        Statamic.$fieldActions.add('replicator-fieldtype', {
            title: 'Block clipboard',
            visible: ({ vm }) => {
                track(vm);

                return false;
            },
            run: () => {},
        });

        Statamic.$fieldActions.add('replicator-fieldtype', {
            title: __('Paste Block'),
            icon: 'clipboard-check',
            visible: ({ vm }) => {
                const item = read();

                return !!item && fits(vm, item);
            },
            run: ({ vm }) => paste(vm, (vm.value || []).length),
        });

        Statamic.$fieldActions.add('replicator-fieldtype-set', {
            title: __('Copy Block'),
            icon: 'clipboard',
            run: ({ values }) => copy(values),
        });

        Statamic.$fieldActions.add('replicator-fieldtype-set', {
            title: __('Paste Block Below'),
            icon: 'clipboard-check',
            visible: ({ values }) => {
                const item = read();
                const field = fieldOf(values._id);

                return !!item && (!field || fits(field, item));
            },
            run: ({ values, index }) => {
                const field = fieldOf(values._id);

                if (!field) {
                    Statamic.$toast.error(__('The block could not be pasted here.'));
                    return;
                }

                paste(field, index + 1);
            },
        });
    });
})();
