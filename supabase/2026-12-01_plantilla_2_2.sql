-- Plantilla de consentimiento 2.2 (01/12/2026)
-- Decreto 154/2004 de Canarias, anexo VI (registro de clientes): domicilio del cliente.
-- Los productos utilizados y los datos del representante van en consent_forms.form_data (JSON),
-- no necesitan columnas nuevas.
--
-- Ensayo: ejecutar primero entre BEGIN; … ROLLBACK; y comprobar.
-- Vuelta atrás: ALTER TABLE public.clients DROP CONSTRAINT IF EXISTS clients_address_length;
--               ALTER TABLE public.clients DROP COLUMN IF EXISTS address;

ALTER TABLE public.clients
  ADD COLUMN IF NOT EXISTS address text;

ALTER TABLE public.clients
  DROP CONSTRAINT IF EXISTS clients_address_length;
ALTER TABLE public.clients
  ADD CONSTRAINT clients_address_length CHECK (address IS NULL OR char_length(address) <= 200);

COMMENT ON COLUMN public.clients.address IS
  'Domicilio del cliente (registro de clientes, anexo VI del Decreto 154/2004). Se pide al firmar el consentimiento.';
