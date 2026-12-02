-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema la_brasserie
-- -----------------------------------------------------
DROP SCHEMA IF EXISTS `la_brasserie` ;

-- -----------------------------------------------------
-- Schema la_brasserie
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `la_brasserie` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ;
USE `la_brasserie` ;

-- -----------------------------------------------------
-- Table `la_brasserie`.`usuarios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `la_brasserie`.`usuarios` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `senha` VARCHAR(255) NOT NULL,
  `criado_em` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `email` (`email` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `la_brasserie`.`pedidos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `la_brasserie`.`pedidos` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `usuario_id` INT NOT NULL,
  `endereco` VARCHAR(200) NOT NULL,
  `numero` VARCHAR(20) NOT NULL,
  `bairro` VARCHAR(100) NOT NULL,
  `complemento` VARCHAR(100) NULL DEFAULT NULL,
  `forma_pagamento` VARCHAR(50) NOT NULL,
  `troco_para` DECIMAL(10,2) NULL DEFAULT NULL,
  `total` DECIMAL(10,2) NOT NULL,
  `status` VARCHAR(30) NULL DEFAULT 'Em preparo',
  `criado_em` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `usuario_id` (`usuario_id` ASC) VISIBLE,
  CONSTRAINT `pedidos_ibfk_1`
    FOREIGN KEY (`usuario_id`)
    REFERENCES `la_brasserie`.`usuarios` (`id`)
    ON DELETE CASCADE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `la_brasserie`.`itens_pedido`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `la_brasserie`.`itens_pedido` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `pedido_id` INT NOT NULL,
  `prato_nome` VARCHAR(150) NOT NULL,
  `quantidade` INT NOT NULL,
  `preco_unitario` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `pedido_id` (`pedido_id` ASC) VISIBLE,
  CONSTRAINT `itens_pedido_ibfk_1`
    FOREIGN KEY (`pedido_id`)
    REFERENCES `la_brasserie`.`pedidos` (`id`)
    ON DELETE CASCADE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


-- -----------------------------------------------------
-- Table `la_brasserie`.`reservas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `la_brasserie`.`reservas` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `usuario_id` INT NOT NULL,
  `filial` VARCHAR(100) NOT NULL,
  `data_reserva` DATE NOT NULL,
  `horario` TIME NOT NULL,
  `pessoas` INT NOT NULL,
  `observacoes` TEXT NULL DEFAULT NULL,
  `status` VARCHAR(30) NULL DEFAULT 'Confirmada',
  `criado_em` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `usuario_id` (`usuario_id` ASC) VISIBLE,
  CONSTRAINT `reservas_ibfk_1`
    FOREIGN KEY (`usuario_id`)
    REFERENCES `la_brasserie`.`usuarios` (`id`)
    ON DELETE CASCADE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_unicode_ci;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
