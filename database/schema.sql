/*
=========================================================
 Budget Tracker Database Setup Instructions
=========================================================

REQUIREMENTS:

PostgreSQL Version:
    PostgreSQL 18+

Database Name:
    BudgetTrackerDB

PostgreSQL User:
    postgres

PostgreSQL Port:
    5435


IMPORTANT:
SQL cannot enforce:
    - PostgreSQL username
    - PostgreSQL port
    - Server location

These must match the connection command used below.


=========================================================
 CREATE DATABASE (ONLY IF IT DOES NOT EXIST)
=========================================================

Run this from Terminal:

createdb -U postgres -p 5435 BudgetTrackerDB


=========================================================
 RUN THIS SCHEMA FILE
=========================================================

After creating the database, run:

psql -U postgres -p 5435 -d BudgetTrackerDB -f schema.sql


This will create:

    ✓ expenses table
    ✓ budgets table
    ✓ monthly_summary table
    ✓ biweekly_summary table
    ✓ indexes
    ✓ constraints
    ✓ triggers


=========================================================
 BACKEND DATABASE CONNECTION
=========================================================

The backend must use these settings:

User:
    postgres

Database:
    BudgetTrackerDB

Host:
    localhost

Port:
    5435


Example backend configuration:

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "BudgetTrackerDB",
    password: "YOUR_PASSWORD",
    port: 5435
});


Replace YOUR_PASSWORD with the PostgreSQL password.


=========================================================
 APPLICATION STARTUP
=========================================================

Backend:

cd backend

npm install

npm run dev


Frontend (new terminal):

cd frontend

npm install

npm run dev


Expected URLs:

Frontend:
    http://localhost:5173

Backend:
    http://localhost:5001


=========================================================
 END OF SETUP INSTRUCTIONS
=========================================================
*/


DO $$
BEGIN

    IF current_database() <> 'BudgetTrackerDB' THEN
        RAISE EXCEPTION
        'Wrong database. Please run this schema on BudgetTrackerDB';
    END IF;

END $$;


CREATE EXTENSION IF NOT EXISTS plpgsql;


--
-- Name: appschema; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA appschema;


ALTER SCHEMA appschema OWNER TO postgres;

--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: biweekly_summary; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.biweekly_summary (
    id integer NOT NULL,
    month text NOT NULL,
    year integer NOT NULL,
    biweek_period integer NOT NULL,
    total_expenses numeric(10,2) DEFAULT 0 NOT NULL,
    remaining_balance numeric(10,2) DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT biweekly_summary_biweek_period_check CHECK ((biweek_period = ANY (ARRAY[1, 2])))
);


ALTER TABLE public.biweekly_summary OWNER TO postgres;

--
-- Name: biweekly_summary_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.biweekly_summary ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.biweekly_summary_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: budgets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.budgets (
    id integer NOT NULL,
    month text NOT NULL,
    year integer NOT NULL,
    monthly_budget numeric(10,2) DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.budgets OWNER TO postgres;

--
-- Name: budgets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.budgets ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.budgets_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: expenses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.expenses (
    id integer NOT NULL,
    name text NOT NULL,
    amount numeric(10,2) NOT NULL,
    expense_type text NOT NULL,
    frequency text,
    expense_date date NOT NULL,
    month text NOT NULL,
    biweek_period integer NOT NULL,
    year integer NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT expenses_biweek_period_check CHECK ((biweek_period = ANY (ARRAY[1, 2]))),
    CONSTRAINT expenses_expense_type_check CHECK ((expense_type = ANY (ARRAY['one-time'::text, 'monthly'::text, 'biweekly'::text])))
);


ALTER TABLE public.expenses OWNER TO postgres;

--
-- Name: expenses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.expenses ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.expenses_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: monthly_summary; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.monthly_summary (
    id integer NOT NULL,
    month text NOT NULL,
    year integer NOT NULL,
    total_expenses numeric(10,2) DEFAULT 0 NOT NULL,
    total_budget numeric(10,2) DEFAULT 0 NOT NULL,
    remaining_balance numeric(10,2) DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.monthly_summary OWNER TO postgres;

--
-- Name: monthly_summary_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.monthly_summary ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.monthly_summary_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: biweekly_summary biweekly_summary_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.biweekly_summary
    ADD CONSTRAINT biweekly_summary_pkey PRIMARY KEY (id);


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (id);


--
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- Name: monthly_summary monthly_summary_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.monthly_summary
    ADD CONSTRAINT monthly_summary_pkey PRIMARY KEY (id);


--
-- Name: biweekly_summary unique_biweekly_summary; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.biweekly_summary
    ADD CONSTRAINT unique_biweekly_summary UNIQUE (month, year, biweek_period);


--
-- Name: budgets unique_month_year; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT unique_month_year UNIQUE (month, year);


--
-- Name: monthly_summary unique_monthly_summary; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.monthly_summary
    ADD CONSTRAINT unique_monthly_summary UNIQUE (month, year);


--
-- Name: idx_biweekly_summary; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_biweekly_summary ON public.biweekly_summary USING btree (month, year, biweek_period);


--
-- Name: idx_expenses_biweek; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_biweek ON public.expenses USING btree (biweek_period, month, year);


--
-- Name: idx_expenses_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_date ON public.expenses USING btree (expense_date);


--
-- Name: idx_expenses_month_year; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_month_year ON public.expenses USING btree (month, year);


--
-- Name: idx_expenses_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_type ON public.expenses USING btree (expense_type);


--
-- Name: idx_monthly_summary; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_monthly_summary ON public.monthly_summary USING btree (month, year);


--
-- Name: biweekly_summary update_biweekly_summary_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_biweekly_summary_updated_at BEFORE UPDATE ON public.biweekly_summary FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: budgets update_budgets_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_budgets_updated_at BEFORE UPDATE ON public.budgets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: expenses update_expenses_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON public.expenses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: monthly_summary update_monthly_summary_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_monthly_summary_updated_at BEFORE UPDATE ON public.monthly_summary FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: biweekly_summary fk_biweekly_summary_budget; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.biweekly_summary
    ADD CONSTRAINT fk_biweekly_summary_budget FOREIGN KEY (month, year) REFERENCES public.budgets(month, year) ON DELETE CASCADE;


--
-- Name: expenses fk_expense_budget; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT fk_expense_budget FOREIGN KEY (month, year) REFERENCES public.budgets(month, year) ON DELETE CASCADE;


--
-- Name: monthly_summary fk_monthly_summary_budget; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.monthly_summary
    ADD CONSTRAINT fk_monthly_summary_budget FOREIGN KEY (month, year) REFERENCES public.budgets(month, year) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 45LAjV62MpXK9OY12tAskbAxUQnjov78c3Z31NAjTfMnH8HK65W43twuFOiFegN
