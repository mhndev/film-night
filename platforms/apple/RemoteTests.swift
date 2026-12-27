import XCTest

final class RemoteTests: XCTestCase {
    func testPlayAndReturn() throws {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let test = app.buttons["Test player"]
        XCTAssertTrue(test.waitForExistence(timeout: 25))
        let remote = XCUIRemote.shared
        if !test.hasFocus { remote.press(.up) }
        if !test.hasFocus { remote.press(.left) }
        XCTAssertTrue(test.hasFocus)
        remote.press(.select)
        let hidden = expectation(for: NSPredicate(format:"exists == false"), evaluatedWith:test)
        wait(for:[hidden], timeout:12)
        sleep(3)
        let capture = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
        capture.name = "Silent test clip"
        capture.lifetime = .keepAlways
        add(capture)
        remote.press(.menu)
        XCTAssertTrue(test.waitForExistence(timeout:12))
    }
}
