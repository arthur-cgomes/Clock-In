import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1771809032450 implements MigrationInterface {
  name = 'Migration1771809032450';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."point_record_pointrecordtype_enum" AS ENUM('entry', 'prohibited', 'break', 'return', 'exit')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."point_record_justificationtype_enum" AS ENUM('adjust_time', 'certificate', 'delay', 'lack', 'holiday', 'vacation', 'day_off', 'record')`,
    );
    await queryRunner.query(
      `CREATE TABLE "point_record" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "pointRecordType" "public"."point_record_pointrecordtype_enum" NOT NULL DEFAULT 'prohibited', "justificationType" "public"."point_record_justificationtype_enum" NOT NULL DEFAULT 'record', "dateTime" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, CONSTRAINT "PK_136513a816ccbc663a537d4014b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b1f6547db2aff8cbff3e21a0d0" ON "point_record" ("active") `,
    );
    await queryRunner.query(
      `CREATE TABLE "company" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, "cnpj" character varying NOT NULL, "timezone" character varying NOT NULL DEFAULT 'America/Sao_Paulo', CONSTRAINT "UQ_b55d9c6e6adfa3c6de735c5a2eb" UNIQUE ("cnpj"), CONSTRAINT "PK_056f7854a7afdba7cbd6d45fc20" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7af3a230e5ea242d23dffbb239" ON "company" ("active") `,
    );
    await queryRunner.query(
      `CREATE TABLE "team" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, "companyId" uuid NOT NULL, CONSTRAINT "PK_f57d8293406df4af348402e4b74" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_40155273090138872f133708eb" ON "team" ("active") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."user_usertype_enum" AS ENUM('super_admin', 'company_admin', 'team_admin', 'collaborator', 'free_trial')`,
    );
    await queryRunner.query(
      `CREATE TABLE "user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "email" character varying NOT NULL, "password" character varying, "name" character varying NOT NULL, "document" character varying NOT NULL, "birthDate" date NOT NULL, "phone" character varying NOT NULL, "blockedUser" boolean NOT NULL DEFAULT false, "userType" "public"."user_usertype_enum" NOT NULL DEFAULT 'free_trial', "companyId" uuid, "teamId" uuid, "photo" character varying, CONSTRAINT "UQ_71fdad8489d3d818ec393e6eb14" UNIQUE ("document"), CONSTRAINT "UQ_335a7b396d5a7b840e2e31200b4" UNIQUE ("email", "document"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_843f46779f60b45032874be95b" ON "user" ("active") `,
    );
    await queryRunner.query(
      `CREATE TABLE "workload_config" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "userId" uuid NOT NULL, "dailyMinutes" integer NOT NULL DEFAULT '480', "effectiveFrom" date NOT NULL, CONSTRAINT "PK_a3e8b4484dc9c2d30d4f15e53f6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3b732b4a741a05ab16dad1a5f2" ON "workload_config" ("active") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."notification_type_enum" AS ENUM('forgot_entry', 'forgot_exit', 'adjustment_approved', 'adjustment_rejected', 'overtime')`,
    );
    await queryRunner.query(
      `CREATE TABLE "notification" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "userId" uuid NOT NULL, "type" "public"."notification_type_enum" NOT NULL, "message" character varying NOT NULL, "read" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_705b6c7cdf9b2c2ff7ac7872cb7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c1e6bbf3c1ace573811a12c19d" ON "notification" ("active") `,
    );
    await queryRunner.query(
      `CREATE TABLE "refresh_token" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "userId" uuid NOT NULL, "token" character varying NOT NULL, "expiresAt" TIMESTAMP NOT NULL, "revoked" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b575dd3c21fb0831013c909e7fe" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b76d50d120eefffc825d1c72e7" ON "refresh_token" ("active") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."audit_log_action_enum" AS ENUM('create', 'update', 'delete')`,
    );
    await queryRunner.query(
      `CREATE TABLE "audit_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "entityName" character varying NOT NULL, "entityId" character varying NOT NULL, "action" "public"."audit_log_action_enum" NOT NULL, "performedBy" character varying, "oldValue" jsonb, "newValue" jsonb, CONSTRAINT "PK_07fefa57f7f5ab8fc3f52b3ed0b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cf627ebebe567a412fe2f7b4fd" ON "audit_log" ("active") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."adjustment_request_originaltype_enum" AS ENUM('entry', 'prohibited', 'break', 'return', 'exit')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."adjustment_request_requestedtype_enum" AS ENUM('entry', 'prohibited', 'break', 'return', 'exit')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."adjustment_request_originaljustification_enum" AS ENUM('adjust_time', 'certificate', 'delay', 'lack', 'holiday', 'vacation', 'day_off', 'record')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."adjustment_request_requestedjustification_enum" AS ENUM('adjust_time', 'certificate', 'delay', 'lack', 'holiday', 'vacation', 'day_off', 'record')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."adjustment_request_status_enum" AS ENUM('pending', 'approved', 'rejected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "adjustment_request" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleteAt" TIMESTAMP, "active" boolean NOT NULL DEFAULT true, "pointRecordId" uuid NOT NULL, "requestedBy" character varying NOT NULL, "approvedBy" character varying, "originalType" "public"."adjustment_request_originaltype_enum" NOT NULL, "requestedType" "public"."adjustment_request_requestedtype_enum" NOT NULL, "originalJustification" "public"."adjustment_request_originaljustification_enum", "requestedJustification" "public"."adjustment_request_requestedjustification_enum", "status" "public"."adjustment_request_status_enum" NOT NULL DEFAULT 'pending', "comment" text, "requesterId" uuid, "approverId" uuid, CONSTRAINT "PK_fdaf73ac8f4bfda4db30b98f8bf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9a5da9def394639c6f05bf8856" ON "adjustment_request" ("active") `,
    );
    await queryRunner.query(
      `CREATE TABLE "team_users_user" ("teamId" uuid NOT NULL, "userId" uuid NOT NULL, CONSTRAINT "PK_b15f37b0ce77b1f0bb3e5b98633" PRIMARY KEY ("teamId", "userId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e51365666f6e400fe5f85d709a" ON "team_users_user" ("teamId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3645709c5fc6fa1178ebe7f7b9" ON "team_users_user" ("userId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "point_record" ADD CONSTRAINT "FK_eb03f8c33306ff2392cfef7f3e5" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "team" ADD CONSTRAINT "FK_f621d803ce9f3284a559f68fbc5" FOREIGN KEY ("companyId") REFERENCES "company"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_86586021a26d1180b0968f98502" FOREIGN KEY ("companyId") REFERENCES "company"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_1e89f1fd137dc7fea7242377e25" FOREIGN KEY ("teamId") REFERENCES "team"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "workload_config" ADD CONSTRAINT "FK_445d7bfb150d758165cac393761" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notification" ADD CONSTRAINT "FK_1ced25315eb974b73391fb1c81b" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_token" ADD CONSTRAINT "FK_8e913e288156c133999341156ad" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "adjustment_request" ADD CONSTRAINT "FK_f2a00acc255159b79a928914ca8" FOREIGN KEY ("pointRecordId") REFERENCES "point_record"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "adjustment_request" ADD CONSTRAINT "FK_65d04b8d65c196ab0d573fbba8e" FOREIGN KEY ("requesterId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "adjustment_request" ADD CONSTRAINT "FK_0e3cb25f4298d0fd58256f302b9" FOREIGN KEY ("approverId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_users_user" ADD CONSTRAINT "FK_e51365666f6e400fe5f85d709ab" FOREIGN KEY ("teamId") REFERENCES "team"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_users_user" ADD CONSTRAINT "FK_3645709c5fc6fa1178ebe7f7b9c" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "team_users_user" DROP CONSTRAINT "FK_3645709c5fc6fa1178ebe7f7b9c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_users_user" DROP CONSTRAINT "FK_e51365666f6e400fe5f85d709ab"`,
    );
    await queryRunner.query(
      `ALTER TABLE "adjustment_request" DROP CONSTRAINT "FK_0e3cb25f4298d0fd58256f302b9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "adjustment_request" DROP CONSTRAINT "FK_65d04b8d65c196ab0d573fbba8e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "adjustment_request" DROP CONSTRAINT "FK_f2a00acc255159b79a928914ca8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_token" DROP CONSTRAINT "FK_8e913e288156c133999341156ad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notification" DROP CONSTRAINT "FK_1ced25315eb974b73391fb1c81b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "workload_config" DROP CONSTRAINT "FK_445d7bfb150d758165cac393761"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_1e89f1fd137dc7fea7242377e25"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_86586021a26d1180b0968f98502"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team" DROP CONSTRAINT "FK_f621d803ce9f3284a559f68fbc5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "point_record" DROP CONSTRAINT "FK_eb03f8c33306ff2392cfef7f3e5"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3645709c5fc6fa1178ebe7f7b9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e51365666f6e400fe5f85d709a"`,
    );
    await queryRunner.query(`DROP TABLE "team_users_user"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9a5da9def394639c6f05bf8856"`,
    );
    await queryRunner.query(`DROP TABLE "adjustment_request"`);
    await queryRunner.query(
      `DROP TYPE "public"."adjustment_request_status_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."adjustment_request_requestedjustification_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."adjustment_request_originaljustification_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."adjustment_request_requestedtype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."adjustment_request_originaltype_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_cf627ebebe567a412fe2f7b4fd"`,
    );
    await queryRunner.query(`DROP TABLE "audit_log"`);
    await queryRunner.query(`DROP TYPE "public"."audit_log_action_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b76d50d120eefffc825d1c72e7"`,
    );
    await queryRunner.query(`DROP TABLE "refresh_token"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c1e6bbf3c1ace573811a12c19d"`,
    );
    await queryRunner.query(`DROP TABLE "notification"`);
    await queryRunner.query(`DROP TYPE "public"."notification_type_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3b732b4a741a05ab16dad1a5f2"`,
    );
    await queryRunner.query(`DROP TABLE "workload_config"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_843f46779f60b45032874be95b"`,
    );
    await queryRunner.query(`DROP TABLE "user"`);
    await queryRunner.query(`DROP TYPE "public"."user_usertype_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_40155273090138872f133708eb"`,
    );
    await queryRunner.query(`DROP TABLE "team"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7af3a230e5ea242d23dffbb239"`,
    );
    await queryRunner.query(`DROP TABLE "company"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b1f6547db2aff8cbff3e21a0d0"`,
    );
    await queryRunner.query(`DROP TABLE "point_record"`);
    await queryRunner.query(
      `DROP TYPE "public"."point_record_justificationtype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."point_record_pointrecordtype_enum"`,
    );
  }
}
