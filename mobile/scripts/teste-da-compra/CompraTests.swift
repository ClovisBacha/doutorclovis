import XCTest
import StoreKitTest

final class CompraTests: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "br.com.obstetrica.app")
  var sessao: SKTestSession!

  override func setUpWithError() throws {
    continueAfterFailure = false
    sessao = try SKTestSession(configurationFileNamed: "Plus")
    sessao.resetToDefaultState()
    sessao.clearTransactions()
    sessao.disableDialogs = true
    sessao.storefront = "BRA"
    sessao.locale = Locale(identifier: "pt_BR")
  }
  override func tearDown() { sessao.clearTransactions() }

  func foto(_ nome: String) {
    let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot()); a.name = nome; a.lifetime = .keepAlways; add(a)
  }
  func com(_ texto: String) -> XCUIElement {
    app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] %@", texto)).firstMatch
  }
  func abrirVenda() {
    app.terminate()
    app.open(URL(string: "obstetrica:///assinatura?origem=perfil")!)
    // Está no pé da tela, na venda e para quem já tem o plano: com o Mac pesado,
    // a abertura do app passa de meio minuto.
    XCTAssertTrue(com("Gerenciar assinatura").waitForExistence(timeout: 90)); sleep(2)
  }
  func rolarAte(_ texto: String) {
    // Primeiro o botão que ela tocaria; depois, o que faltar, no dedo.
    let ver = app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'Ver os planos'")).firstMatch
    if ver.exists && ver.isHittable { ver.tap(); sleep(2) }
    // Arrasta pela margem, onde não há nada para tocar: com o Mac pesado, o
    // `swipeUp` no meio da tela virava um toque e abria a amostra da atividade.
    let de = app.coordinate(withNormalizedOffset: CGVector(dx: 0.98, dy: 0.80))
    let ate = app.coordinate(withNormalizedOffset: CGVector(dx: 0.98, dy: 0.35))
    for _ in 0..<12 {
      if com(texto).exists && com(texto).isHittable { return }
      de.press(forDuration: 0.05, thenDragTo: ate)
    }
  }

  func test1PrecosEAnual() {
    abrirVenda(); foto("1-abriu")
    rolarAte("Assinar o anual"); foto("2-planos")
    XCTAssertTrue(com("99,90").exists); XCTAssertTrue(com("34,90").exists); XCTAssertTrue(com("249,90").exists)
    // As contas saem do preço da loja: 99,90 / 12, e contra 12 vezes 34,90.
    XCTAssertTrue(com("8,33").exists); XCTAssertTrue(com("76%").exists)
    app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'Assinar o anual'")).firstMatch.tap()
    XCTAssertTrue(com("está tudo aberto").waitForExistence(timeout: 20)); foto("3-comprou")
    XCTAssertEqual(sessao.allTransactions().map(\.productIdentifier), ["br.com.obstetrica.app.plano.anual"])
    abrirVenda(); foto("4-reabriu-com-plano")
    XCTAssertFalse(com("Escolha o seu plano").exists)
  }

  func test2Vitalicio() {
    abrirVenda(); rolarAte("Vitalício")
    com("Vitalício").tap(); sleep(1)
    foto("5-vitalicio-escolhido")
    let b = app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'vitalício'"))
    for i in 0..<b.count { print("BOTAO", b.element(boundBy: i).label) }
    b.element(boundBy: b.count - 1).tap()
    XCTAssertTrue(com("está tudo aberto").waitForExistence(timeout: 20)); foto("6-vitalicio-comprado")
    XCTAssertEqual(sessao.allTransactions().map(\.productIdentifier), ["br.com.obstetrica.app.plano.vitalicio"])
  }

  func test3RestaurarSemNada() {
    abrirVenda(); rolarAte("Restaurar compras")
    com("Restaurar compras").tap()
    let nada = com("Não encontramos o Plus").waitForExistence(timeout: 20); foto("7-nada-a-restaurar")
    XCTAssertTrue(nada)
  }

  func test4CompraRecusada() async throws {
    try await sessao.setSimulatedError(.generic(.networkError(URLError(.notConnectedToInternet))), forAPI: .purchase)
    await MainActor.run {
      abrirVenda(); rolarAte("Assinar o anual")
      app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'Assinar o anual'")).firstMatch.tap()
      let aviso = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] 'internet' OR label CONTAINS[c] 'tente de novo'")).firstMatch
      let avisou = aviso.waitForExistence(timeout: 20); foto("8-erro")
      XCTAssertTrue(avisou); print("AVISO", aviso.label)
      XCTAssertFalse(com("está tudo aberto").exists)
    }
  }

  func test5Reembolso() throws {
    abrirVenda(); rolarAte("Assinar o anual")
    app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'Assinar o anual'")).firstMatch.tap()
    XCTAssertTrue(com("está tudo aberto").waitForExistence(timeout: 20))
    try sessao.refundTransaction(identifier: UInt(sessao.allTransactions()[0].identifier))
    sleep(3); abrirVenda(); foto("9-depois-do-reembolso")
    rolarAte("Escolha o seu plano")
    XCTAssertTrue(com("Escolha o seu plano").exists)
  }
}
