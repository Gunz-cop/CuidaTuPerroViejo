-- Contador propio de visitas · esquema completo (SDD 1.0.2, §5).
-- Única migración de la base `cuidatuperroviejo-visitas` (binding VISITAS_DB).
-- Incluye las tablas que usan las fases 2 y 3: solo la fase 1 crea migraciones aquí (T8).

CREATE TABLE eventos (
  id           INTEGER PRIMARY KEY,
  ts           INTEGER NOT NULL,              -- epoch ms de recepción
  dia          TEXT    NOT NULL,              -- YYYY-MM-DD local
  ruta         TEXT,                          -- normalizada; NULL si clase='invalido'
  ref_tipo     TEXT    NOT NULL CHECK (ref_tipo IN ('directo','interno','buscador','social','otro')),
  ref_host     TEXT,                          -- solo host, sin ruta ni parámetros
  pais         TEXT    NOT NULL,              -- ISO-3166 alfa-2; 'XX' desconocido; 'T1' Tor
  dispositivo  TEXT    NOT NULL CHECK (dispositivo IN ('movil','tableta','escritorio','otro')),
  navegador    TEXT    NOT NULL,
  consent      TEXT    NOT NULL CHECK (consent IN ('a','r','n','g')),
  clase        TEXT    NOT NULL CHECK (clase IN ('lector','bot','dueno','invalido')),
  motivo       TEXT    CHECK (motivo IN ('ua','centro_datos','tope_persona','ruta')),
  vid          TEXT,                          -- solo clase='lector' con consent='a'
  visita_nueva INTEGER NOT NULL DEFAULT 0 CHECK (visita_nueva IN (0,1)),
  -- COALESCE: en SQLite un CHECK que evalúa a NULL pasa; sin él, 'bot' sin motivo se aceptaría
  CHECK (CASE clase
           WHEN 'bot'      THEN COALESCE(motivo, '') IN ('ua','centro_datos','tope_persona')
           WHEN 'invalido' THEN COALESCE(motivo, '') = 'ruta'
           ELSE motivo IS NULL
         END),
  CHECK (vid IS NULL OR (clase = 'lector' AND consent = 'a'))
);
CREATE INDEX eventos_dia_clase ON eventos (dia, clase);
CREATE INDEX eventos_vid ON eventos (vid) WHERE vid IS NOT NULL;
CREATE INDEX eventos_ts ON eventos (ts);

CREATE TABLE personas (
  vid              TEXT PRIMARY KEY,
  primera_ts       INTEGER NOT NULL,
  ultima_ts        INTEGER NOT NULL,
  visita_inicio_ts INTEGER NOT NULL,
  dia_ultima       TEXT    NOT NULL,
  vistas_dia       INTEGER NOT NULL
);
CREATE INDEX personas_ultima ON personas (ultima_ts);

CREATE TABLE resumenes (
  tipo           TEXT NOT NULL CHECK (tipo IN ('dia','semana','mes')),
  inicio         TEXT NOT NULL,           -- YYYY-MM-DD local
  vistas         INTEGER NOT NULL,        -- clase='lector'
  vistas_a       INTEGER NOT NULL,        -- lector con consent='a'
  vistas_r       INTEGER NOT NULL,
  vistas_g       INTEGER NOT NULL,
  vistas_n       INTEGER NOT NULL,
  personas       INTEGER NOT NULL,
  personas_nuevas INTEGER NOT NULL,
  visitas        INTEGER NOT NULL,        -- SUM(visita_nueva) de lectores con vid
  bots_ua        INTEGER NOT NULL,
  bots_centro_datos INTEGER NOT NULL,
  bots_tope      INTEGER NOT NULL,
  invalidos      INTEGER NOT NULL,
  dueno          INTEGER NOT NULL,
  estado         TEXT NOT NULL CHECK (estado IN ('provisional','cerrado')),
  calculado_ts   INTEGER NOT NULL,
  PRIMARY KEY (tipo, inicio)
);

CREATE TABLE desgloses (
  tipo      TEXT NOT NULL CHECK (tipo IN ('dia','semana','mes')),
  inicio    TEXT NOT NULL,
  dimension TEXT NOT NULL CHECK (dimension IN ('ruta','ref_tipo','ref_host','pais','dispositivo','navegador')),
  valor     TEXT NOT NULL,                -- '(otros)' agrupa lo que queda fuera del top 50
  vistas    INTEGER NOT NULL,
  personas  INTEGER NOT NULL,
  PRIMARY KEY (tipo, inicio, dimension, valor)
);

CREATE TABLE dueno_dispositivos (
  id         TEXT PRIMARY KEY,            -- 128 bits aleatorios, base64url
  nombre     TEXT NOT NULL,               -- p. ej. «iPhone Safari»
  creado_ts  INTEGER NOT NULL,
  revocado_ts INTEGER
);

CREATE TABLE dueno_ips (
  ip        TEXT PRIMARY KEY,             -- IPv4 exacta o prefijo IPv6 /64 normalizado ('2001:db8:1:2::/64')
  nota      TEXT NOT NULL DEFAULT '',
  creado_ts INTEGER NOT NULL
);

-- I-9: los resúmenes cerrados no se modifican
CREATE TRIGGER resumenes_cerrados_inmutables BEFORE UPDATE ON resumenes
WHEN OLD.estado = 'cerrado' BEGIN SELECT RAISE(ABORT, 'resumen cerrado'); END;
CREATE TRIGGER resumenes_cerrados_no_borrar BEFORE DELETE ON resumenes
WHEN OLD.estado = 'cerrado' BEGIN SELECT RAISE(ABORT, 'resumen cerrado'); END;
