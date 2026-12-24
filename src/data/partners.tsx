// Clients RizQara Tech has built for. These are styled wordmarks, not the
// clients' official logos. To use a real logo, add `logo: '/images/clients/<file>.svg'`
// (with the client's permission) and it will be shown instead of the wordmark.
export type ClientBrand = {
    name: string;
    logo?: string;
    url?: string;
};

export const clients: ClientBrand[] = [
    { name: 'HR Glow' },
    { name: 'Henna Royalin' },
    { name: 'Pizora' },
    { name: 'Elite Society' },
    { name: 'ASSURE' },
    { name: 'Property World' },
    { name: 'YCN' },
    { name: 'ESN Global' },
    { name: 'Voca' },
    { name: 'ISP System' },
    { name: 'FFA Ltd' },
    { name: 'Auraz' },
    { name: 'RizQara Times' },
    { name: 'RizQara Foundation' },
    { name: 'RizQara Global Edu' },
];

export const ClientWordmark = ({ client }: { client: ClientBrand }) => {
    if (client.logo) {
        return <img src={client.logo} alt={client.name} className="rq-client-logo" loading="lazy" decoding="async" />;
    }
    return <span className="rq-client-name">{client.name}</span>;
};
