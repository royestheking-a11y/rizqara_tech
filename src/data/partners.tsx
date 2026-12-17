// Clients RizQara Tech has built for. These are styled wordmarks, not the
// clients' official logos. To use a real logo, add `logo: '/images/clients/<file>.svg'`
// (with the client's permission) and it will be shown instead of the wordmark.
export type ClientBrand = {
    name: string;
    monogram: string;
    logo?: string;
    url?: string;
};

export const clients: ClientBrand[] = [
    { name: 'HR Glow', monogram: 'HG' },
    { name: 'Henna Royalin', monogram: 'HR' },
    { name: 'Pizora', monogram: 'P' },
    { name: 'Elite Society', monogram: 'ES' },
    { name: 'ASSURE', monogram: 'A' },
];

export const ClientWordmark = ({ client }: { client: ClientBrand }) => {
    if (client.logo) {
        return <img src={client.logo} alt={client.name} className="h-10 w-auto object-contain" loading="lazy" decoding="async" />;
    }
    return (
        <span className="rq-client-wordmark" aria-label={client.name}>
            <span className="rq-client-mono" aria-hidden="true">{client.monogram}</span>
            <span className="rq-client-name">{client.name}</span>
        </span>
    );
};
